export type FaceData = {
  pip: number
  keywords: string[]
  action: string
  range: number
  animationFrame: number
}

export type Faces = {
  first: string | null
  second: string | null
  three: string | null
  four: string | null
  five: string | null
  six: string | null
}

export type Character = {
  hp: number
  mana?: number
  faces: string[]
  name?: string
  spells?: string[]
}
export type HexCell = {
  q: number
  r: number
  origin: "origin" | "target"
}

export type Keyword = {
  description: {
    en: string
    es: string
    pt: string
  }
  AoE?: HexCell[]
  color: string
}

export type FacesJson = Record<string, FaceData>
