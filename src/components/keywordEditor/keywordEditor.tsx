"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Keyword, HexCell } from "../../types/faceData"

export default function KeywordEditor() {
  const router = useRouter()
  const [keywordsJson, setKeywordsJson] = useState<Record<string, Keyword>>({})
  const [name, setName] = useState("")
  const [descriptionEn, setDescriptionEn] = useState("")
  const [descriptionEs, setDescriptionEs] = useState("")
  const [descriptionPt, setDescriptionPt] = useState("")
  const [color, setColor] = useState("#c4c4c4")
  const [selectedKeyword, setSelectedKeyword] = useState("")
  const [aoeCells, setAoeCells] = useState<HexCell[]>([])
  const [showAoE, setShowAoE] = useState(false)
  const [aoeOrigin, setAoeOrigin] = useState<"origin" | "target">("target")

  useEffect(() => {
    const savedKeywords = localStorage.getItem("keywords")
    if (savedKeywords) {
      setKeywordsJson(JSON.parse(savedKeywords))
    } else {
      fetch("/keywords.json")
        .then((res) => res.json())
        .then((data: Record<string, Keyword>) => setKeywordsJson(data))
    }
  }, [])

  const handleSave = () => {
    if (!name.trim()) return

    const sanitizedColor =
      color.startsWith("#") && color.length === 7 ? color : "#c4c4c4"

    const updated = {
      ...keywordsJson,
      [name]: {
        description: {
          en: descriptionEn,
          es: descriptionEs,
          pt: descriptionPt,
        },
        AoE: aoeCells,
        color: sanitizedColor,
      },
    }

    setKeywordsJson(updated)
    localStorage.setItem("keywords", JSON.stringify(updated))
  }

  const handleDelete = () => {
    if (!selectedKeyword) return

    const updated = { ...keywordsJson }
    delete updated[selectedKeyword]

    setKeywordsJson(updated)
    localStorage.setItem("keywords", JSON.stringify(updated))

    setSelectedKeyword("")
    setName("")
    setDescriptionEn("")
    setDescriptionEs("")
    setDescriptionPt("")
    setColor("#c4c4c4")
    setAoeCells([])
    setShowAoE(false)
  }

  const handleSelectKeyword = (key: string) => {
    setSelectedKeyword(key)
    const k = keywordsJson[key]
    if (k) {
      setName(key)
      setDescriptionEn(k.description.en)
      setDescriptionEs(k.description.es)
      setDescriptionPt(k.description.pt)
      setColor(k.color)
      setAoeCells(k.AoE ?? [])
    } else {
      setName("")
      setDescriptionEn("")
      setDescriptionEs("")
      setDescriptionPt("")
      setColor("#c4c4c4")
      setAoeCells([])
    }
    setShowAoE(key.startsWith("AoE:"))
  }

  const goHome = () => router.push("/")
  const goCharacter = () => router.push("/characterEditor")
  const goFace = () => router.push("/faceEditor")

  const toggleAoE = () => {
    if (!name.trim()) return
    if (showAoE) {
      if (name.startsWith("AoE:")) setName(name.replace(/^AoE:/, ""))
      setShowAoE(false)
      setAoeCells([])
    } else {
      if (!name.startsWith("AoE:")) setName(`AoE:${name}`)
      setShowAoE(true)
    }
  }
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
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string)
        if (typeof importedData === "object") {
          setKeywordsJson(importedData)
          localStorage.setItem("keywords", JSON.stringify(importedData))
          alert("Importación exitosa ✅")
        } else {
          alert("El archivo no contiene un JSON válido ❌")
        }
      } catch (err) {
        alert("Error al leer el archivo JSON ❌")
      }
    }
    reader.readAsText(file)
  }

  const handleSelectCell = (cell: HexCell) => {
    const cellWithOrigin = { ...cell, origin: aoeOrigin }
    setAoeCells((prev) => {
      const exists = prev.find((c) => c.q === cell.q && c.r === cell.r)
      if (exists) {
        return prev.filter((c) => !(c.q === cell.q && c.r === cell.r))
      }
      return [...prev, cellWithOrigin]
    })
  }

  const generateHexGrid = (radius: number) => {
    const cells: HexCell[] = []
    for (let q = -radius; q <= radius; q++) {
      for (let r = -radius; r <= radius; r++) {
        if (Math.abs(q + r) <= radius) cells.push({ q, r, origin: aoeOrigin })
      }
    }
    return cells
  }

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
        <h1>Keyword Editor</h1>

        <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
          <button onClick={goHome} style={{ padding: "0.5rem 1rem" }}>
            Home
          </button>
          <button onClick={goCharacter} style={{ padding: "0.5rem 1rem" }}>
            Character Editor
          </button>
          <button onClick={goFace} style={{ padding: "0.5rem 1rem" }}>
            face Editor
          </button>
          <button onClick={toggleAoE} style={{ padding: "0.5rem 1rem" }}>
            AoE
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
            placeholder="Nombre de la keyword"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
          <input
            type="text"
            placeholder="Descripción (EN)"
            value={descriptionEn}
            onChange={(e) => setDescriptionEn(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
          <input
            type="text"
            placeholder="Descripción (ES)"
            value={descriptionEs}
            onChange={(e) => setDescriptionEs(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
          <input
            type="text"
            placeholder="Descripción (PT)"
            value={descriptionPt}
            onChange={(e) => setDescriptionPt(e.target.value)}
            style={{
              padding: "0.5rem",
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
          />
          <label>
            Color:
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              style={{ marginLeft: 8 }}
            />
          </label>
          <button
            onClick={handleSave}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#448bf5",
              color: "white",
            }}
          >
            Guardar
          </button>
        </div>

        <select
          value={selectedKeyword}
          onChange={(e) => handleSelectKeyword(e.target.value)}
          style={{
            padding: "0.5rem",
            borderRadius: 4,
            border: "1px solid #ccc",
            marginBottom: "1rem",
          }}
        >
          <option value="">Selecciona una keyword...</option>
          {Object.keys(keywordsJson).map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>

        <button className="delete" onClick={handleDelete}>
          Eliminar
        </button>
        <button
          onClick={() => exportJSON(keywordsJson, "keywords.json")}
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#44c759",
            color: "white",
            marginTop: "0.5rem",
          }}
        >
          Export Keywords
        </button>
      </div>

      {showAoE && (
        <div>
          <h2>AoE Creator</h2>

          <div style={{ marginBottom: "1rem" }}>
            <button
              onClick={() => setAoeOrigin("origin")}
              style={{
                padding: "0.3rem 0.6rem",
                marginRight: "0.5rem",
                backgroundColor: aoeOrigin === "origin" ? "#448bf5" : "#ddd",
                color: aoeOrigin === "origin" ? "white" : "black",
                borderRadius: 4,
              }}
            >
              Origin
            </button>
            <button
              onClick={() => setAoeOrigin("target")}
              style={{
                padding: "0.3rem 0.6rem",
                backgroundColor: aoeOrigin === "target" ? "#448bf5" : "#ddd",
                color: aoeOrigin === "target" ? "white" : "black",
                borderRadius: 4,
              }}
            >
              Target
            </button>
          </div>

          <div
            style={{
              position: "relative",
              width: 300,
              height: 300,
              margin: "0 auto",
            }}
          >
            {generateHexGrid(2).map((cell) => {
              const selected = aoeCells.some(
                (c) => c.q === cell.q && c.r === cell.r,
              )
              const size = 40
              const x = size * Math.sqrt(3) * (cell.q + cell.r / 2) + 150
              const y = size * 1.5 * cell.r + 150

              return (
                <div
                  key={`${cell.q},${cell.r}`}
                  onClick={() => handleSelectCell(cell)}
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    width: size,
                    height: size,
                    transform: "translate(-50%, -50%)",
                    clipPath:
                      "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
                    backgroundColor: selected ? "#448bf5" : "#ddd",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    fontSize: 10,
                    color: "white",
                  }}
                >
                  {cell.q},{cell.r}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </main>
  )
}
