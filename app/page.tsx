"use client"

import { useRouter } from "next/navigation"

export default function HomePage() {
  const router = useRouter()

  const irACharacterEditor = () => {
    router.push("/characterEditor")
  }
  const irAKeywordEditor = () => {
    router.push("/keywordEditor")
  }
  const irAFaceEditor = () => {
    router.push("/faceEditor")
  }

  return (
    <div
      style={{
        padding: "2rem",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <h1>Página Inicial</h1>
      <button
        onClick={irACharacterEditor}
        style={{
          marginTop: "1rem",
          padding: "0.5rem 1rem",
          cursor: "pointer",
          backgroundColor: "#0070f3",
          color: "white",
          border: "none",
          borderRadius: "5px",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        Character Editor
      </button>
      <button
        onClick={irAKeywordEditor}
        style={{
          marginTop: "1rem",
          padding: "0.5rem 1rem",
          cursor: "pointer",
          backgroundColor: "#0070f3",
          color: "white",
          border: "none",
          borderRadius: "5px",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        Keyword Editor
      </button>
      <button
        onClick={irAFaceEditor}
        style={{
          marginTop: "1rem",
          padding: "0.5rem 1rem",
          cursor: "pointer",
          backgroundColor: "#0070f3",
          color: "white",
          border: "none",
          borderRadius: "5px",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        Face Editor
      </button>
    </div>
  )
}
