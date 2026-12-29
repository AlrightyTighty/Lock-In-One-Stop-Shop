import styles from "./Intro.module.css"
import { SessionContext, useSession } from "../../context/SessionContext"
import { useContext } from "react"

const Intro = () => {
    const { sessionContext } = useSession();

    return (
        <section className={styles.introSection}>
            <p className="title-text">
                LOCK-IN ONE-STOP SHOP
            </p>
            <p className="body-text center">
                So, you’ve got Adderall. That’s the energy you need to lock in! But the energy is only half the battle. Without proper setup and direction, you could spend all of that energy on something you didn’t mean to.
            </p>
            <p className="body-text center">
                This app provides a five-stage process to allow your sessions to be as productive as possible!
            </p>
            <button onClick={sessionContext.goToNextPage} className="capsule main-button">
                Start!
            </button>
        </section>

    )
}

export default Intro