import React, { useCallback, useEffect, useRef, useState, type ReactPromise, type RefObject } from 'react'
import styles from "./Summary.module.css"
import { Image, Layer, Rect, Sprite, Stage } from 'react-konva'
import Konva from 'konva'
import kittyImageSrc from "../../assets/spritesheets/kitty-spritesheet.png"
import doggieImageSrc from "../../assets/spritesheets/dog-spritesheet.png"
import cheeseImageSrc from "../../assets/spritesheets/cheese.png"
import { useSession } from '../../context/SessionContext'

const doggieImage = new window.Image();
doggieImage.src = doggieImageSrc

const kittyImage = new window.Image();
kittyImage.src = kittyImageSrc

const cheeseImage = new window.Image();
cheeseImage.src = cheeseImageSrc

const CharacterState = {
    DRAGGED: "dragged",
    SIT: "sit",
    LAY: "lay",
    WANDER: "wander",
    CHASE: "chase",
    FALLING: "falling"
} as const;

type CharacterState = typeof CharacterState[keyof typeof CharacterState]

interface Character {
    sprite: RefObject<Konva.Sprite>,
    targetX: number | null,
    state: CharacterState,
    timeWandered: number,
    timeSat: number,
    speed: number,
    wanderX: number
    timeWanderXChosen: number,
    directionOffset: number
}


const getBottomY = (sprite: Konva.Sprite, stage: Konva.Stage) => {
    const frames = sprite.animations()[sprite.animation()];
    const frameHeight = frames[sprite.frameIndex() * 4 + 3];

    return stage.height() - frameHeight * sprite.scaleY();
}

const tick = (character: Character, stage: Konva.Stage, deltaTime: number, setCheeseInfo: React.Dispatch<React.SetStateAction<CheeseInfo[]>>) => {
    switch (character.state) {
        case CharacterState.DRAGGED:
            character.sprite.current.animation("sit")
            break;
        case CharacterState.CHASE:
            character.sprite.current.animation("walk")
            character.sprite.current.frameRate(6)
            if (!character.targetX) {
                character.state = CharacterState.WANDER
                character.timeWandered = Date.now();
            } else {
                const direction = Math.sign(character.targetX - character.sprite.current.x())
                character.sprite.current.x(character.sprite.current.x() + direction * character.speed / deltaTime)
                if (direction != 0)
                    character.sprite.current.scaleX(character.directionOffset * direction * Math.abs(character.sprite.current.scaleX()))

                if (Math.abs(character.targetX - character.sprite.current.x()) < 10) {
                    // React may run the updater late or more than once, so it must not read or change character
                    const eatenX = character.targetX;
                    character.targetX = null;
                    setCheeseInfo((prev) => prev.filter(e => e.spawnX !== eatenX))
                }
            }

            break;
        case CharacterState.FALLING:
            character.sprite.current.animation("sit")
            character.sprite.current.frameRate(1)
            const bottomY = getBottomY(character.sprite.current, stage)
            if (character.sprite.current.getPosition().y >= bottomY) {
                character.sprite.current.y(bottomY);
                character.state = CharacterState.WANDER;
                character.sprite.current.animation("walk")
                character.timeWandered = Date.now();
            } else {
                character.sprite.current.y(character.sprite.current.y() + 4);
            }
            break;
        case CharacterState.WANDER:
            if (character.targetX != null) {
                character.state = CharacterState.CHASE
                break;
            }
            character.sprite.current.frameRate(6)
            character.sprite.current.animation("walk")
            if (Date.now() - character.timeWanderXChosen > 5000 || Math.abs(character.wanderX - character.sprite.current.x()) < 10) {
                character.wanderX = Math.random() * stage.width();
                character.timeWanderXChosen = Date.now();
            }


            if (Date.now() - character.timeWandered > 15000) {
                character.state = CharacterState.SIT
                character.timeSat = Date.now();
                break;
            }

            const direction = Math.sign(character.wanderX - character.sprite.current.x())
            character.sprite.current.x(character.sprite.current.x() + direction * character.speed / deltaTime)
            if (direction != 0)
                character.sprite.current.scaleX(character.directionOffset * direction * Math.abs(character.sprite.current.scaleX()))
            break;
        case CharacterState.SIT:
            character.sprite.current.frameRate(1)
            character.sprite.current.animation("sit")
            if (Date.now() - character.timeSat > 10000) {
                character.state = CharacterState.LAY;
            }
            break;
        case CharacterState.LAY:
            character.sprite.current.frameRate(0.5)
            character.sprite.current.animation("lay")
    }
}

const doggieAnimations = {
    "walk": [0, 1184, 592, 592, 592, 1184, 592, 592, 1184, 1184, 592, 592, 0, 1776, 592, 592, 592, 1776, 592, 592, 1184, 1776, 592, 592],
    "lay": [0, 2960, 740, 592, 1036, 2960, 740, 592],
    "sit": [0, 2368, 592, 592, 592, 2368, 592, 592]
}

const kittyAnimations = {
    "walk": [0, 600, 600, 600, 600, 600, 600, 600, 1200, 600, 600, 600, 1800, 600, 600, 600, 2400, 600, 600, 600, 3000, 600, 600, 600],
    "lay": [0, 1200, 600, 600, 600, 1200, 600, 600, 1200, 1200, 600, 600, 1800, 1200, 600, 600, 2400, 1200, 600, 600],
    "sit": [0, 1, 2, 3, 4, 5, 6, 7].flatMap((num) => [num * 600, 0, 600, 600])
}

interface CheeseInfo {
    spawnX: number,
}

const Game = () => {
    const doggieRef = useRef<Konva.Sprite>(null!)
    const kittyRef = useRef<Konva.Sprite>(null!)
    const stageRef = useRef<Konva.Stage | null>(null)
    const loadedRef = useRef<boolean>(false);

    const charactersRef = useRef<Character[]>([])

    const [cheeseInfo, setCheeseInfo] = useState<CheeseInfo[]>([])

    useEffect(() => {
        if (loadedRef.current)
            return;

        loadedRef.current = true;
        const characters = [
            {
                sprite: kittyRef,
                targetX: null,
                state: CharacterState.FALLING as CharacterState,
                timeWandered: 0,
                timeSat: 0,
                speed: 30,
                wanderX: 0,
                timeWanderXChosen: 0,
                directionOffset: 1
            },
            {
                sprite: doggieRef,
                targetX: null,
                state: CharacterState.FALLING as CharacterState,
                timeWandered: Date.now(),
                timeSat: Date.now(),
                speed: 20,
                wanderX: 0,
                timeWanderXChosen: Date.now(),
                directionOffset: -1
            },
        ]

        charactersRef.current = characters

        doggieRef.current.start()
        kittyRef.current.start()

        doggieRef.current.on("dragstart", () => { characters[1].state = CharacterState.DRAGGED })
        doggieRef.current.on("dragend", () => { characters[1].state = CharacterState.FALLING })
        kittyRef.current.on("dragstart", () => { characters[0].state = CharacterState.DRAGGED })
        kittyRef.current.on("dragend", () => { characters[0].state = CharacterState.FALLING })

        const deltaTime = 17
        const stage = stageRef.current;
        if (!stage)
            return;

        setInterval(() => {
            characters.forEach(c => { tick(c, stage, deltaTime, setCheeseInfo); })
        }, deltaTime)
    }, [])

    useEffect(() => {
        if (charactersRef.current.length == 0)
            return;

        // for each cheese, find the closest unoccupied tiny

        // console.log(charactersRef.current)
        // what if cheese is already targeted!?!?!?

        const cheesesToSearch = cheeseInfo.filter(ci => !charactersRef.current.some(c => c.targetX == ci.spawnX))

        console.log("All character current cheese desires")
        console.log(charactersRef.current.map((c) => c.targetX))

        console.log("All current cheese positions")
        console.log(cheeseInfo.map((ci) => ci.spawnX))

        console.log("All non-desired cheese positions")
        console.log(cheesesToSearch.map(ci => ci.spawnX))

        for (let cheese of cheesesToSearch) {
            const toChoose = charactersRef.current.filter(c => !c.targetX).sort((c1, c2) => Math.abs(c1.sprite.current.x() - cheese.spawnX) - Math.abs(c2.sprite.current.x() - cheese.spawnX))
            if (toChoose.length == 0) {
                return;
            }
            toChoose[0].targetX = cheese.spawnX;
            if (([CharacterState.DRAGGED, CharacterState.FALLING, CharacterState.CHASE] as CharacterState[]).indexOf(toChoose[0].state) == -1) {
                toChoose[0].state = CharacterState.CHASE
            }
        }


    }, [cheeseInfo])

    // console.log(cheeseInfo);

    return <Stage onClick={(e) => {
        if (e.target == e.target.getStage()) {
            // console.log("stage clicked!")
            if (cheeseInfo.find(ci => ci.spawnX == e.currentTarget.getStage()!.getPointerPosition()!.x))
                return;
            setCheeseInfo((prev) => [...prev, { spawnX: e.currentTarget.getStage()!.getPointerPosition()!.x }])
        }
    }} ref={stageRef} width={800} height={600}>
        <Layer>
            <Sprite
                ref={doggieRef}
                animations={doggieAnimations}
                image={doggieImage}
                animation="sit"
                scaleX={0.25}
                scaleY={0.25}
                offsetX={529 / 2}
                draggable={true}
            />
            <Sprite
                ref={kittyRef}
                animations={kittyAnimations}
                image={kittyImage}
                animation="sit"
                scaleX={0.25}
                scaleY={0.25}
                offsetX={300}
                offsetY={-100}
                draggable={true}
            />
            {cheeseInfo.map((cheeseInfo) => {
                return <Image key={cheeseInfo.spawnX} image={cheeseImage} x={cheeseInfo.spawnX} y={600 - 54} scaleX={0.25} scaleY={0.25} />
            })}
        </Layer>
    </Stage>
}

const Summary = () => {
    const { sessionContext } = useSession();
    return (
        <>
            <h1 className={styles.titleText}>You finished!!!!</h1>
            <p className={"body-text"}>Good job on the lock-in!!! Have some tinies to celebrate</p>
            <Game />
            <p className={"body-text"}>Here were the thoughts you wrote down during the session:</p>
            <fieldset className={styles.checklistContainer}>
                <ul className={styles.checklist}>
                    {sessionContext.thoughts.map((item, index) =>
                        <li key={index} className={styles.checklistItem + " body-text"}>
                            <label>{item}</label>
                        </li>)
                    }
                </ul>
            </fieldset>
            <button onClick={sessionContext.goToNextPage} className="capsule main-button">
                Back to start!
            </button>
        </>
    );
}

export default Summary