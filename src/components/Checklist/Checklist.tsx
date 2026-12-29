import { useState } from "react"
import styles from "./Checklist.module.css"
import { useSession } from "../../context/SessionContext"

const Checklist = () => {
    const items: readonly string[] = [
        `I have eaten a light meal with good protein. 
        (When in doubt, egg and cheese on toast)`,
        `My immediate working area is clean and distraction-free.`,
        `I have water and multiple high-protein snacks near me.`,
        `I have placed my phone in a place where I can hear it ring, but nothing else.`,
        `My desktop notifications are disabled and unimportant apps/tabs are closed.`
    ]

    const { sessionContext } = useSession();

    return (
        <section className={styles.checklistSection}>
            <p className="title-text">
                Checklist
            </p>
            <p className="body-text center">
                Let’s make sure you’re ready for this session. Simple checklist, once you’re ready, press continue!
            </p>
            <fieldset className={styles.checklistContainer}>
                <ul className={styles.checklist}>
                    {items.map((item, index) =>
                        <li key={index} className={styles.checklistItem + " body-text"}>
                            <label htmlFor={index.toString()}>{item}</label>
                            <input className={styles.checkbox} type="checkbox" id={index.toString()} />
                        </li>)
                    }
                </ul>
            </fieldset>
            <button onClick={sessionContext.goToNextPage} className="capsule main-button">
                Continue!
            </button>
        </section>
    )
}

export default Checklist