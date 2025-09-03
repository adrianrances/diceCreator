"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";

const imgMap: Record<string, string | null> = {
  meleeNormal: "/dice30.png",
  melee8: "/dice36.png",
  shieldPristine: "/dice37.png",
  shot1: "/dice42.png",
  shot2: "/dice43.png",
  heal3: "/dice44.png",
  dodge: "/dice47.png",
  nothing: null,
};

type Faces = {
  first: string | null;
  second: string | null;
  three: string | null;
  four: string | null;
  five: string | null;
  six: string | null;
};

const initialFaces: Faces = {
  first: null,
  second: null,
  three: null,
  four: null,
  five: null,
  six: null,
};

type FaceData = {
  pip: number;
  keywords: string[];
  action: string;
  range: number;
  animationFrame: number;
};

type FacesJson = Record<string, FaceData>;

export default function Page() {
  const [faces, setFaces] = useState<Faces>(initialFaces);
  const [hp, setHp] = useState(0);
  const [mana, setMana] = useState(0);
  const [name, setName] = useState("");
  const [facesDict, setFacesDict] = useState<FacesJson>({});
  const [selectedFaceKey, setSelectedFaceKey] = useState<string | null>(null);

  const [draggedImg, setDraggedImg] = useState<string | null>(null);
  const [sourceFace, setSourceFace] = useState<keyof Faces | null>(null);
  const [droppedInside, setDroppedInside] = useState(false);

  const [charactersJson, setCharactersJson] = useState<Record<string, any>>({});
  const [selectedCharacter, setSelectedCharacter] = useState<string>("");

  useEffect(() => {
    fetch("/facesInfo.json")
      .then((res) => res.json())
      .then((data) => setFacesDict(data))
      .catch(console.error);

    // cargar personajes desde API
    fetch("/api/characters")
      .then((res) => res.json())
      .then((data) => setCharactersJson(data))
      .catch(console.error);
  }, []);

  const handleDragStart = (
    e: React.DragEvent,
    img: string,
    faceId: keyof Faces | null = null
  ) => {
    setDraggedImg(img);
    setSourceFace(faceId);
    setDroppedInside(false);
  };

  const handleDrop = (e: React.DragEvent, faceId: keyof Faces) => {
    e.preventDefault();
    if (draggedImg) {
      setFaces((prev) => ({
        ...prev,
        [faceId]: draggedImg,
      }));
      setDroppedInside(true);
    }
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleDragEnd = () => {
    if (!droppedInside && sourceFace) {
      setFaces((prev) => ({
        ...prev,
        [sourceFace]: null,
      }));
    }
    setDraggedImg(null);
    setSourceFace(null);
    setDroppedInside(false);
  };

  const handleSave = async () => {
    const facesAsNames = (Object.values(faces) as (string | null)[]).map(
      (img) => {
        const hit = Object.entries(imgMap).find(([, path]) => path === img);
        return hit ? hit[0] : "nothing";
      }
    );

    const updatedJson = {
      ...charactersJson,
      [name || "Character"]: { hp, mana, faces: facesAsNames },
    };

    setCharactersJson(updatedJson);

    // guardar en disco vía API
    await fetch("/api/characters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedJson),
    });
  };

  const handleSelectCharacter = (charName: string) => {
    const data = charactersJson[charName];
    if (!data) return;

    setName(charName);
    setHp(data.hp ?? 0);
    setMana(data.mana ?? 0);

    const nextFaces: Faces = { ...initialFaces };
    const keys = Object.keys(nextFaces) as (keyof Faces)[];
    (data.faces as string[]).slice(0, keys.length).forEach((f, i) => {
      nextFaces[keys[i]] = imgMap[f] || null;
    });

    setFaces(nextFaces);
  };

  const getFaceInfo = (faceKey: string | null) => {
    if (!faceKey) return null;
    return facesDict[faceKey] || null;
  };

  const faceKeys = Object.keys(faces) as (keyof Faces)[];
  const menuFaces = Object.entries(imgMap).filter(([k, v]) => v !== null) as [
    string,
    string
  ][];

  return (
    <div className="master">
      <div className="characterInfo">
        <div className="character">
          <div className="life">
            <input
              type="number"
              value={hp}
              onChange={(e) => setHp(Number(e.target.value))}
              placeholder="HP"
            />
          </div>

          <div className="mana">
            <input
              type="number"
              value={mana}
              onChange={(e) => setMana(Number(e.target.value))}
              placeholder="Mana"
            />
          </div>

          <input
            className="name"
            type="text"
            placeholder="Nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input type="button" value="save" onClick={handleSave} />

          <select
            value={selectedCharacter}
            onChange={(e) => {
              setSelectedCharacter(e.target.value);
              handleSelectCharacter(e.target.value);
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
        <div className="dice">
          <div
            className="faces"
            id="row"
            onDrop={(e) => handleDrop(e, "first")}
            onDragOver={handleDragOver}
            onClick={() =>
              setSelectedFaceKey(
                faces.first
                  ? Object.entries(imgMap).find(
                      ([_, v]) => v === faces.first
                    )![0]
                  : null
              )
            }
          >
            {faces.first && (
              <Image
                src={faces.first!}
                alt="first"
                width={50}
                height={50}
                draggable
                onDragStart={(e) => handleDragStart(e, faces.first!, "first")}
                onDragEnd={handleDragEnd}
              />
            )}
          </div>

          <div className="column">
            {["second", "three", "four"].map((faceId) => (
              <div
                key={faceId}
                className="faces"
                onDrop={(e) => handleDrop(e, faceId as keyof Faces)}
                onDragOver={handleDragOver}
                onClick={() =>
                  setSelectedFaceKey(
                    faces[faceId as keyof Faces]
                      ? Object.entries(imgMap).find(
                          ([, v]) => v === faces[faceId as keyof Faces]
                        )![0]
                      : null
                  )
                }
              >
                {faces[faceId as keyof Faces] && (
                  <Image
                    src={faces[faceId as keyof Faces]!}
                    alt={faceId}
                    width={50}
                    height={50}
                    draggable
                    onDragStart={(e) =>
                      handleDragStart(
                        e,
                        faces[faceId as keyof Faces]!,
                        faceId as keyof Faces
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
              className="faces"
              id="row"
              onDrop={(e) => handleDrop(e, faceId as keyof Faces)}
              onDragOver={handleDragOver}
              onClick={() =>
                setSelectedFaceKey(
                  faces[faceId as keyof Faces]
                    ? Object.entries(imgMap).find(
                        ([, v]) => v === faces[faceId as keyof Faces]
                      )![0]
                    : null
                )
              }
            >
              {faces[faceId as keyof Faces] && (
                <Image
                  src={faces[faceId as keyof Faces]!}
                  alt={faceId}
                  width={50}
                  height={50}
                  draggable
                  onDragStart={(e) =>
                    handleDragStart(
                      e,
                      faces[faceId as keyof Faces]!,
                      faceId as keyof Faces
                    )
                  }
                  onDragEnd={handleDragEnd}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="faceControl">
        <div className="facesMenu">
          {menuFaces.map(([key, img]) => (
            <div key={key} style={{ textAlign: "center" }}>
              <Image
                src={img}
                alt={key}
                width={50}
                height={50}
                draggable
                onDragStart={(e) => handleDragStart(e, img)}
                onClick={() => setSelectedFaceKey(key)}
              />
            </div>
          ))}
        </div>

        <div className="facesInfo">
          {selectedFaceKey && getFaceInfo(selectedFaceKey) ? (
            (() => {
              const info = getFaceInfo(selectedFaceKey);
              if (!info) return null;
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
              );
            })()
          ) : (
            <div>Selecciona una cara para ver su info</div>
          )}
        </div>
      </div>
    </div>
  );
}
