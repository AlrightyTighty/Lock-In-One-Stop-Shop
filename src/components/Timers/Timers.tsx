import styles from "./Timers.module.css"
import { SessionContext, useSession } from "../../context/SessionContext"
import { useContext, useRef } from "react"

const Timers = () => {
    const { sessionContext, setSessionContext } = useSession();
    const waterTimerInputRef = useRef<HTMLInputElement | null>(null);
    const snackTimerInputRef = useRef<HTMLInputElement | null>(null);
    const standTimerInputRef = useRef<HTMLInputElement | null>(null);

    const progressToNextPage = () => {
        const waterTimerInput = waterTimerInputRef.current
        const snackTimerInput = snackTimerInputRef.current
        const standTimerInput = standTimerInputRef.current

        if (!sessionContext.goToNextPage || !waterTimerInput || !snackTimerInput || !standTimerInput)
            return;

        const newSessionContext: SessionContext = {
            ...sessionContext,
            waterTimer: {
                notificationSent: false,
                durationSeconds: parseInt(waterTimerInput.value) * 60,
            },
            snackTimer: {
                notificationSent: false,
                durationSeconds: parseInt(snackTimerInput.value) * 60,
            },
            standTimer: {
                notificationSent: false,
                durationSeconds: parseInt(standTimerInput.value) * 60,
            }
        }

        setSessionContext(newSessionContext);
        sessionContext.goToNextPage();
    }

    return (
        <section className={styles.timersSection}>
            <p className="title-text">
                Timers
            </p>
            <p className="body-text center">
                Adderall can super-lock you in, making you forget the basics!
            </p>
            <p className="body-text center">
                Set some timers here to make sure you’re not forgetting basic human needs.
            </p>
            <h2 className={styles.timersHeader}>
                Timers
            </h2>
            <ul className={styles.timerList + " screen-center"}>
                <p className={styles.timerLine}>Water: every <input ref={waterTimerInputRef} type="number" min={5} defaultValue={20} max={30} /> minutes</p>
                <p className={styles.timerLine}>Snack: every <input ref={snackTimerInputRef} type="number" min={5} defaultValue={5} max={60} /> minutes</p>
                <p className={styles.timerLine}>Stand for one minute: every <input ref={standTimerInputRef} type="number" min={30} max={60} defaultValue={30} /> minutes</p>
            </ul>
            <button onClick={progressToNextPage} className="capsule main-button">
                Start!
            </button>
        </section>

    )
}

export default Timers