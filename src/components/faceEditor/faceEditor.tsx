"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { FaceData } from "../../types/faceData"

export default function FaceEditor() {
  const router = useRouter()
  const [facesJson, setFacesJson] = useState<Record<string, FaceData>>({})
  const [selectedFace, setSelectedFace] = useState("")
  const [pip, setPip] = useState(1)
  const [action, setAction] = useState("")
  const [keywords, setKeywords] = useState("")
  const [range, setRange] = useState(0)
  const [animationFrame, setAnimationFrame] = useState(1)

  // 📦 Cargar desde localStorage o archivo JSON
  useEffect(() => {
    const savedFaces = localStorage.getItem("faces")
    if (savedFaces) {
      setFacesJson(JSON.parse(savedFaces))
    } else {
      fetch("/data/facesInfo.json")
        .then((res) => res.json())
        .then((data) => setFacesJson(data))
        .catch(() => setFacesJson({}))
    }
  }, [])

  // 🧠 Guardar cambios
  const handleSave = () => {
    if (!selectedFace.trim()) return alert("Escribe un nombre para la cara")

    const newFace: FaceData = {
      pip,
      action,
      keywords: keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
      range,
      animationFrame,
    }

    const updated = { ...facesJson, [selectedFace]: newFace }
    setFacesJson(updated)
    localStorage.setItem("faces", JSON.stringify(updated))
  }

  // 🗑 Borrar cara
  const handleDelete = () => {
    if (!selectedFace) return
    const updated = { ...facesJson }
    delete updated[selectedFace]
    setFacesJson(updated)
    localStorage.setItem("faces", JSON.stringify(updated))
    setSelectedFace("")
    setPip(1)
    setAction("")
    setKeywords("")
    setRange(0)
    setAnimationFrame(1)
  }

  // ✏️ Seleccionar cara
  const handleSelectFace = (key: string) => {
    setSelectedFace(key)
    const f = facesJson[key]
    if (f) {
      setPip(f.pip)
      setAction(f.action)
      setKeywords(f.keywords.join(", "))
      setRange(f.range)
      setAnimationFrame(f.animationFrame)
    }
  }

  // 📤 Exportar JSON
  const exportJSON = (data: any, fileName: string) => {
    const jsonString = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonString], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
  }

  // 📥 Importar JSON
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string)
        if (typeof importedData === "object") {
          setFacesJson(importedData)
          localStorage.setItem("faces", JSON.stringify(importedData))
          alert("Importación exitosa ✅")
        } else {
          alert("Archivo JSON inválido ❌")
        }
      } catch {
        alert("Error al leer el archivo JSON ❌")
      }
    }
    reader.readAsText(file)
  }

  // 🔀 Navegación
  const goHome = () => router.push("/")
  const goCharacter = () => router.push("/characterEditor")
  const goKeyword = () => router.push("/keywordEditor")

  return (
    <main
      style={{
        maxWidth: 700,
        margin: "2rem auto",
        padding: "1rem",
        backgroundColor: "#f0f4ff",
        borderRadius: 8,
        display: "flex",
        gap: "2rem",
        flexDirection: "row",
      }}
    >
      <div>
        <h1>Face Editor</h1>

        <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
          <button onClick={goHome} style={{ padding: "0.5rem 1rem" }}>
            Home
          </button>
          <button onClick={goCharacter} style={{ padding: "0.5rem 1rem" }}>
            Character Editor
          </button>
          <button onClick={goKeyword} style={{ padding: "0.5rem 1rem" }}>
            Keyword Editor
          </button>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
            marginBottom: "1rem",
          }}
        >
          <input
            type="text"
            placeholder="Nombre de la cara"
            value={selectedFace}
            onChange={(e) => setSelectedFace(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
          <input
            type="text"
            placeholder="Pip"
            value={pip}
            onChange={(e) => setPip(Number(e.target.value))}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
          <input
            type="text"
            placeholder="Acción"
            value={action}
            onChange={(e) => setAction(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
          <input
            type="text"
            placeholder="Keywords (separadas por coma)"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
          <input
            type="number"
            placeholder="Range"
            value={range}
            onChange={(e) => setRange(Number(e.target.value))}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
          <input
            type="number"
            placeholder="Animation Frame"
            value={animationFrame}
            onChange={(e) => setAnimationFrame(Number(e.target.value))}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />

          <button
            onClick={handleSave}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#448bf5",
              color: "white",
              marginTop: "0.5rem",
            }}
          >
            Guardar
          </button>
        </div>

        <select
          value={selectedFace}
          onChange={(e) => handleSelectFace(e.target.value)}
          style={{
            padding: "0.5rem",
            borderRadius: 4,
            border: "1px solid #ccc",
            marginBottom: "1rem",
          }}
        >
          <option value="">Selecciona una cara...</option>
          {Object.keys(facesJson).map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>

        <button onClick={handleDelete} style={{ marginRight: "1rem" }}>
          Eliminar
        </button>

        <button
          onClick={() => exportJSON(facesJson, "facesInfo.json")}
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#44c759",
            color: "white",
            marginTop: "0.5rem",
          }}
        >
          Export Faces
        </button>

        <label style={{ display: "block", marginTop: "1rem" }}>
          Import Faces:
          <input type="file" accept=".json" onChange={handleImport} />
        </label>
      </div>
    </main>
  )
}
