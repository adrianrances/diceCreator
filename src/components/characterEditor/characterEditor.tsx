"use client"
import { useEffect, useState } from "react"
import styles from "./styles.module.css"
import Image from "next/image"
import charactersData from "../data/characters.json"
import facesData from "../data/facesInfo.json"
import { FaceData, Faces, Character, FacesJson } from "../../types/faceData"
import { useRouter } from "next/navigation"

function getFrameImage(frame: number): string {
  return `/dice${frame}.png`
}

const initialFaces: Faces = {
  first: null,
  second: null,
  three: null,
  four: null,
  five: null,
  six: null,
}

export default function CharacterEditor() {
  const router = useRouter()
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
  const goKeyword = () => router.push("/keywordEditor")
  const goHome = () => router.push("/")
  const goFace = () => router.push("/faceEditor")

  const [faces, setFaces] = useState<Faces>(initialFaces)
  const [hp, setHp] = useState(0)
  const [mana, setMana] = useState(0)
  const [name, setName] = useState("")
  const [facesDict, setFacesDict] = useState<FacesJson>({})
  const [selectedFaceKey, setSelectedFaceKey] = useState<string | null>(null)

  const [draggedKey, setDraggedKey] = useState<string | null>(null)
  const [sourceFace, setSourceFace] = useState<keyof Faces | null>(null)
  const [droppedInside, setDroppedInside] = useState(false)

  const [charactersJson, setCharactersJson] = useState<
    Record<string, Character>
  >({})
  const [selectedCharacter, setSelectedCharacter] = useState<string>("")

  useEffect(() => {
    const savedChars = localStorage.getItem("characters")
    if (savedChars) {
      setCharactersJson(JSON.parse(savedChars))
    } else {
      setCharactersJson(charactersData)
    }
    setFacesDict(facesData)
  }, [])

  const handleDragStart = (
    e: React.DragEvent,
    faceKey: string,
    faceId: keyof Faces | null = null,
  ) => {
    setDraggedKey(faceKey)
    setSourceFace(faceId)
    setDroppedInside(false)
  }

  const handleDrop = (e: React.DragEvent, faceId: keyof Faces) => {
    e.preventDefault()
    if (draggedKey) {
      setFaces((prev) => ({ ...prev, [faceId]: draggedKey }))
      setDroppedInside(true)
    }
  }

  const handleDragOver = (e: React.DragEvent) => e.preventDefault()

  const handleDragEnd = () => {
    if (!droppedInside && sourceFace) {
      setFaces((prev) => ({ ...prev, [sourceFace]: null }))
    }
    setDraggedKey(null)
    setSourceFace(null)
    setDroppedInside(false)
  }

  const handleSave = () => {
    const facesAsKeys = (Object.values(faces) as (string | null)[]).map(
      (key) => key || "nothing",
    )

    const updatedJson = {
      ...charactersJson,
      [name || "Character"]: { hp, mana, faces: facesAsKeys },
    }

    setCharactersJson(updatedJson)
    localStorage.setItem("characters", JSON.stringify(updatedJson))
    console.log("Personaje guardado en localStorage:", updatedJson)
  }
  const handleDelete = () => {
    if (!selectedCharacter) return

    const updatedJson = { ...charactersJson }
    delete updatedJson[selectedCharacter]

    setCharactersJson(updatedJson)
    localStorage.setItem("characters", JSON.stringify(updatedJson))

    setSelectedCharacter("")
    setName("")
    setHp(0)
    setMana(0)
    setFaces(initialFaces)

    console.log("Personaje borrado:", selectedCharacter)
  }

  const handleSelectCharacter = (charName: string) => {
    const data = charactersJson[charName]
    if (!data) return

    setName(charName)
    setHp(data.hp ?? 0)
    setMana(data.mana ?? 0)

    const nextFaces: Faces = { ...initialFaces }
    const keys = Object.keys(nextFaces) as (keyof Faces)[]
    ;(data.faces as string[]).slice(0, keys.length).forEach((f, i) => {
      nextFaces[keys[i]] = f || null
    })

    setFaces(nextFaces)
  }

  const getFaceInfo = (faceKey: string | null) => {
    if (!faceKey) return null
    return facesDict[faceKey] || facesDict["nothing"] || null
  }

  return (
    <main className={styles.main}>
      <div className={styles.characterInfo}>
        <div className={styles.character}>
          <div className={styles.life}>
            <input
              type="number"
              value={hp}
              onChange={(e) => setHp(Number(e.target.value))}
              placeholder="HP"
            />
          </div>

          <div className={styles.mana}>
            <input
              type="number"
              value={mana}
              onChange={(e) => setMana(Number(e.target.value))}
              placeholder="Mana"
            />
          </div>

          <input
            className={styles.name}
            type="text"
            placeholder="Nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input type="button" value="save" onClick={handleSave} />
          <input type="button" value="delete" onClick={handleDelete} />

          <select
            value={selectedCharacter}
            onChange={(e) => {
              setSelectedCharacter(e.target.value)
              handleSelectCharacter(e.target.value)
            }}
          >
            <option value="">Selecciona un personaje...</option>
            {Object.keys(charactersJson).map((charName) => (
              <option key={charName} value={charName}>
                {charName}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.dice}>
          <div
            className={styles.faces}
            id={styles.row}
            onDrop={(e) => handleDrop(e, "first")}
            onDragOver={handleDragOver}
            onClick={() => setSelectedFaceKey(faces.first)}
          >
            {faces.first && getFaceInfo(faces.first) && (
              <Image
                src={getFrameImage(getFaceInfo(faces.first)!.animationFrame)}
                alt="first"
                width={50}
                height={50}
                draggable
                onDragStart={(e) => handleDragStart(e, faces.first!, "first")}
                onDragEnd={handleDragEnd}
              />
            )}
          </div>

          <div className={styles.column}>
            {["second", "three", "four"].map((faceId) => (
              <div
                key={faceId}
                className={styles.faces}
                onDrop={(e) => handleDrop(e, faceId as keyof Faces)}
                onDragOver={handleDragOver}
                onClick={() => setSelectedFaceKey(faces[faceId as keyof Faces])}
              >
                {faces[faceId as keyof Faces] &&
                  getFaceInfo(faces[faceId as keyof Faces]) && (
                    <Image
                      src={getFrameImage(
                        getFaceInfo(faces[faceId as keyof Faces]!)!
                          .animationFrame,
                      )}
                      alt={faceId}
                      width={50}
                      height={50}
                      draggable
                      onDragStart={(e) =>
                        handleDragStart(
                          e,
                          faces[faceId as keyof Faces]!,
                          faceId as keyof Faces,
                        )
                      }
                      onDragEnd={handleDragEnd}
                    />
                  )}
              </div>
            ))}
          </div>

          {["five", "six"].map((faceId) => (
            <div
              key={faceId}
              className={styles.faces}
              id={styles.row}
              onDrop={(e) => handleDrop(e, faceId as keyof Faces)}
              onDragOver={handleDragOver}
              onClick={() => setSelectedFaceKey(faces[faceId as keyof Faces])}
            >
              {faces[faceId as keyof Faces] &&
                getFaceInfo(faces[faceId as keyof Faces]) && (
                  <Image
                    src={getFrameImage(
                      getFaceInfo(faces[faceId as keyof Faces]!)!
                        .animationFrame,
                    )}
                    alt={faceId}
                    width={50}
                    height={50}
                    draggable
                    onDragStart={(e) =>
                      handleDragStart(
                        e,
                        faces[faceId as keyof Faces]!,
                        faceId as keyof Faces,
                      )
                    }
                    onDragEnd={handleDragEnd}
                  />
                )}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.faceControl}>
        <div className={styles.facesMenu}>
          {Object.keys(facesDict).map((key) => (
            <div key={key} style={{ textAlign: "center" }}>
              <Image
                src={`/dice${facesDict[key].animationFrame}.png`}
                alt={key}
                width={50}
                height={50}
                draggable
                onDragStart={(e) => handleDragStart(e, key)}
                onClick={() => setSelectedFaceKey(key)}
              />
            </div>
          ))}
        </div>

        <div className={styles.facesInfo}>
          {selectedFaceKey && getFaceInfo(selectedFaceKey) ? (
            (() => {
              const info = getFaceInfo(selectedFaceKey)
              if (!info) return null
              return (
                <>
                  <div>
                    <b>{selectedFaceKey}</b>
                  </div>
                  <div>Pip: {info.pip}</div>
                  <div>Action: {info.action}</div>
                  {info.keywords.length > 0 && (
                    <div>Keywords: {info.keywords.join(", ")}</div>
                  )}
                  <div>Range: {info.range}</div>
                </>
              )
            })()
          ) : (
            <div>Selecciona una cara para ver su info</div>
          )}
        </div>
      </div>
      <div>
        <input type="button" onClick={goHome} value="home" />
        <input type="button" onClick={goKeyword} value="keyword" />
        <input type="button" onClick={goFace} value="Face" />
        <div>
          <input
            type="button"
            value="Export Characters"
            onClick={() => exportJSON(charactersJson, "characters.json")}
          />
        </div>
      </div>
    </main>
  )
}
