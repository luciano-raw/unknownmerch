"use server"

import { prisma } from "@/lib/prisma"
import { currentUser } from "@clerk/nextjs/server"
import { v4 as uuidv4 } from "uuid"
import sharp from "sharp"
import { revalidatePath } from "next/cache"

export async function generateTunedImage(base64Image: string, style: string) {
  try {
    // 1. Authenticate user
    const user = await currentUser()
    if (!user) {
      return { error: "Debes iniciar sesión para usar la herramienta de Tuning IA." }
    }

    const userId = user.id
    const userEmail = user.primaryEmailAddress?.emailAddress || null

    // 2. Enforce 2-minute Cooldown
    const COOLDOWN_MS = 2 * 60 * 1000 // 2 minutes
    const lastGen = await prisma.aiGeneration.findUnique({
      where: { userId }
    })

    if (lastGen) {
      const elapsed = Date.now() - new Date(lastGen.lastRunAt).getTime()
      if (elapsed < COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((COOLDOWN_MS - elapsed) / 1000)
        return { 
          error: `Debes esperar ${remainingSeconds} segundos antes de tu próxima generación.` 
        }
      }
    }

    // 3. Prepare styling descriptors for Gemini
    let styleDescription = ""
    if (style === "racing-drag") {
      styleDescription = "Racing Drag style. Aggressive aerodynamic body kits, massive drag slick tires in the rear, very small skinny wheels in the front, a giant blower or hood scoop protruding from the engine bay, custom racing livery, wheelie bar, sitting on a professional drag strip with tire smoke."
    } else if (style === "stance") {
      styleDescription = "Stance style. Extreme negative camber on the wheels (tilted inward), slammed suspension (air suspension/bagged) with the body of the car almost touching the ground, and wheels tucked slightly into the fenders. The wheels should be replaced with custom white multi-spoke tuning alloy wheels. The car's original model, year, body color, panels, headlights, front bumper, and the entire background scene from the original photo must remain exactly identical to the original, making it look like a realistic stance-tuning modification of the same car in the same spot."
    } else if (style === "offroad") {
      styleDescription = "Offroad style. Massive lifted suspension, huge knobby mud-terrain offroad tires, external snorkel, heavy-duty bull bar with winch, roof rack loaded with spare tires and tools, LED light bars, set in a rugged mountain dirt trail, splashing mud."
    } else if (style === "brazil") {
      styleDescription = "Brazilian slammed style (estilo brasileño). Bagged air suspension lowered flat to the ground (zero camber), clean smooth body, oversized custom premium alloy wheels (luxury chrome style), open trunk showing a huge custom speaker wall setup with subwoofers, amplifiers, and neon lights inside, set in a brazilian car meet or street party."
    } else {
      return { error: "Estilo no soportado." }
    }

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY
    if (!apiKey) {
      return { error: "API Key de Gemini no configurada." }
    }

    // Remove base64 header if present (e.g. data:image/jpeg;base64,)
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "")

    // 4. Query Gemini multimodal API to analyze the vehicle and generate the optimized prompt
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`
    const headers = {
      "Content-Type": "application/json"
    }
    
    const requestBody = {
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Data
              }
            },
            {
              text: `Analyze the car in this photo. Identify its color, exact make, model, year, body style (e.g. 3-door hatchback), and camera angle, as well as the exact background setting, objects, and lighting of the scene.
Then, write a detailed English prompt for an image generator (like Stable Diffusion or Flux) that recreates the EXACT same car in the EXACT same background scene from the photo, with the following modifications: ${styleDescription}
Crucially, the prompt must explicitly describe the car's original body features, headlights, bumper, paint color, and the original background details to ensure consistency, while applying the slammed suspension, camber, and custom wheels.
Output ONLY the final image generation prompt itself. The prompt must start with 'A professional high-resolution photo of the exact car...' Do not include any intro, explanation, markdown formatting, backticks, or notes.`
            }
          ]
        }
      ]
    }

    const geminiResponse = await fetch(geminiUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(requestBody)
    })

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text()
      console.error("Gemini API error response:", errorText)
      return { error: "Error al comunicarse con la IA para analizar el auto. Intenta nuevamente." }
    }

    const geminiData = await geminiResponse.json()
    const geminiPrompt = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
    
    if (!geminiPrompt) {
      return { error: "La IA no pudo generar el prompt del vehículo." }
    }

    // 4.5. Initialize Supabase and Upload Original Image to get a Public URL
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!supabaseUrl || !supabaseServiceKey) {
      return { error: "Credenciales de Supabase no configuradas en el servidor." }
    }
    
    const { createClient } = await import("@supabase/supabase-js")
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const originalBuffer = Buffer.from(base64Data, "base64")
    const originalFileName = `tuning-ai/original-${uuidv4()}.jpg`
    const { error: originalUploadError } = await supabase.storage
      .from('products')
      .upload(originalFileName, originalBuffer, {
        contentType: 'image/jpeg',
        upsert: false
      })

    if (originalUploadError) {
      console.error("Supabase Original Storage error:", originalUploadError)
      return { error: "Error al almacenar la imagen original para referencia." }
    }

    const { data: { publicUrl: originalImageUrl } } = supabase.storage
      .from('products')
      .getPublicUrl(originalFileName)

    // 5. Generate image URL using Pollinations AI (Flux model) with reference image
    const randomSeed = Math.floor(Math.random() * 9999999)
    const encodedPrompt = encodeURIComponent(geminiPrompt)
    const pollinationsUrl = `https://image.pollinations.ai/p/${encodedPrompt}?width=1024&height=1024&model=flux&nologo=true&seed=${randomSeed}&image=${encodeURIComponent(originalImageUrl)}`

    // 6. Download the generated image from Pollinations AI
    const imageResponse = await fetch(pollinationsUrl)
    if (!imageResponse.ok) {
      return { error: "Error al descargar la imagen generada para agregar marca de agua." }
    }
    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer())

    // 7. Add Watermark and Resize to 600x600 for high WebP compression
    const svgWatermark = `
      <svg width="600" height="600" xmlns="http://www.w3.org/2000/svg">
        <style>
          .watermark-bg {
            fill: rgba(9, 9, 11, 0.8);
          }
          .watermark-text {
            fill: rgba(245, 158, 11, 0.95);
            font-size: 12px;
            font-family: monospace;
            font-weight: 900;
            font-style: italic;
            letter-spacing: 1px;
          }
        </style>
        <!-- Background pill in bottom-right corner -->
        <rect x="420" y="560" width="165" height="24" rx="4" class="watermark-bg" />
        <text x="432" y="576" class="watermark-text">UNKNOWN COMMUNITY</text>
      </svg>
    `

    const watermarkedBuffer = await sharp(imageBuffer)
      .resize(600, 600, { fit: "cover" })
      .composite([
        {
          input: Buffer.from(svgWatermark),
          top: 0,
          left: 0,
        }
      ])
      .webp({ quality: 60, effort: 4 })
      .toBuffer()

    // 8. Upload watermarked image to Supabase Storage
    const fileName = `tuning-ai/${uuidv4()}.webp`
    const { error: uploadError } = await supabase.storage
      .from('products')
      .upload(fileName, watermarkedBuffer, {
        contentType: 'image/webp',
        upsert: false
      })

    if (uploadError) {
      console.error("Supabase Storage error:", uploadError)
      return { error: "Error al almacenar la imagen con marca de agua." }
    }

    const { data: { publicUrl } } = supabase.storage
      .from('products')
      .getPublicUrl(fileName)

    // 9. Save to Database TunedImage
    await prisma.tunedImage.create({
      data: {
        userId,
        userEmail,
        imageUrl: publicUrl,
        style,
        prompt: geminiPrompt
      }
    })

    // 10. Update Cooldown
    await prisma.aiGeneration.upsert({
      where: { userId },
      update: { lastRunAt: new Date() },
      create: { userId, lastRunAt: new Date() }
    })

    revalidatePath("/tuning-ai")
    return {
      success: true,
      imageUrl: publicUrl,
      prompt: geminiPrompt
    }

  } catch (err: any) {
    console.error("Tuning AI error:", err)
    return { error: err.message || "Ocurrió un error inesperado durante la generación." }
  }
}

export async function getTunedImages() {
  try {
    return await prisma.tunedImage.findMany({
      orderBy: {
        createdAt: "desc"
      }
    })
  } catch (err) {
    console.error("Error fetching tuned images:", err)
    return []
  }
}

export async function deleteTunedImage(id: string) {
  try {
    const user = await currentUser()
    if (!user) {
      return { error: "No autorizado." }
    }

    const role = user.publicMetadata?.role as string | undefined
    const isAdmin = user.primaryEmailAddress?.emailAddress === "luciano.raw04@gmail.com" || role === "admin"
    if (!isAdmin) {
      return { error: "No tienes permisos de administrador." }
    }

    // Delete from Supabase Storage too if possible
    const imageRecord = await prisma.tunedImage.findUnique({
      where: { id }
    })

    if (imageRecord && imageRecord.imageUrl.includes("tuning-ai/")) {
      const match = imageRecord.imageUrl.match(/tuning-ai\/[a-f0-9-]+.webp/i)
      if (match) {
        const filePath = match[0]
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        if (supabaseUrl && supabaseServiceKey) {
          const { createClient } = await import("@supabase/supabase-js")
          const supabase = createClient(supabaseUrl, supabaseServiceKey)
          await supabase.storage.from('products').remove([filePath])
        }
      }
    }

    await prisma.tunedImage.delete({
      where: { id }
    })

    revalidatePath("/tuning-ai")
    return { success: true }
  } catch (err: any) {
    console.error("Error deleting tuned image:", err)
    return { error: err.message || "Error al eliminar la imagen del historial." }
  }
}
