import React, { useEffect, useRef, useState } from 'react'
import styles from "./Work.module.css"
import alarmSound from "../../assets/sounds/alarm-sound.mp3"
import { getRemainingTime, resetTimer, useSession, type Timer } from '../../context/SessionContext'

const Work = () => {
    const { sessionContext, setSessionContext } = useSession();

    const currentGoalIndex = sessionContext.goals.findIndex(g => !g.complete)
    const permission = Notification.permission;

    const thoughtFieldRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        const startTime = new Date(Date.now());
        setSessionContext(prev => ({
            ...prev,
            snackTimer: { ...prev.snackTimer, timeStarted: startTime },
            waterTimer: { ...prev.waterTimer, timeStarted: startTime },
            standTimer: { ...prev.standTimer, timeStarted: startTime },
            startTime
        }));
    }, [])

    useEffect(() => {
        (async () => {
            let permission = Notification.permission;
            if (permission === 'default') {
                await Notification.requestPermission();
            }
        })()
    }, [])

    const [now, setNow] = useState(Date.now())
    const resetTimerAndRefresh = (timer: Timer) => {
        resetTimer(timer)
        timer.notificationSent = false
        setSessionContext(prev => ({
            ...prev,
            snackTimer: { ...prev.snackTimer },
            waterTimer: { ...prev.waterTimer },
            standTimer: { ...prev.standTimer },
        }));
    }

    const timers = [
        {
            name: "Water",
            timer: sessionContext.waterTimer
        },
        {
            name: "Snack",
            timer: sessionContext.snackTimer
        },
        {
            name: "Stand",
            timer: sessionContext.standTimer
        }
    ]
    const isAlarmPlaying = timers.some(t => getRemainingTime(t.timer).getTime() == 0);

    // console.log(timersToNotify)

    useEffect(() => {
        const timersToNotify = timers.filter(t => getRemainingTime(t.timer).getTime() === 0).filter(t => t.timer.notificationSent === false)
        for (let timer of timersToNotify) {
            if (permission != 'granted')
                return;

            timer.timer.notificationSent = true;
            const notification = new Notification(`Your ${timer.name.toLowerCase()} timer is up!`, {
                body: "Click me to go check on it!"
            })

            notification.onclick = () => {
                window.focus()
                notification.close()
            }

            setSessionContext(prev => ({
                ...prev,
                snackTimer: { ...prev.snackTimer },
                waterTimer: { ...prev.waterTimer },
                standTimer: { ...prev.standTimer },
            }));
        }
    }, [timers])


    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 1000);
        return () => {
            clearInterval(interval)
        }
    })

    const onThoughtSubmission = (e: React.SubmitEvent) => {
        e.preventDefault();

        const thoughtField = thoughtFieldRef.current
        if (!thoughtField)
            return;

        const thought = thoughtField.value
        sessionContext.thoughts.push(thought);

        const oldPlaceholder = thoughtField.placeholder
        thoughtField.placeholder = "Saved!"
        thoughtField.value = "";

        setTimeout(() => { thoughtField.placeholder = oldPlaceholder }, 2000)

        setSessionContext({ ...sessionContext })
    }

    const startTime = sessionContext.startTime;

    const bark = () => {
        new Notification("Tiny doggie have message...",
            {
                body: Array.from({ length: Math.floor(Math.random() * 5) + 3 }).map(() => "bark").join("") + "!"
            }
        )
    }

    return (
        <div className={styles.workScreen}>
            {isAlarmPlaying && <audio src={alarmSound} autoPlay={true} loop={true} />}
            <div className={styles.workPaneColumn}>
                <div className={styles.goalsPane}>
                    <h1 className={styles.goalsSectionHeader}>Goals</h1>
                    <ol className={styles.goalsList}>
                        {
                            sessionContext.goals.map((goal, index) =>
                                <li onClick={() => {
                                    goal.complete = !goal.complete;
                                    setSessionContext({ ...sessionContext })
                                }} key={index} className={styles.goals + " " + (index == currentGoalIndex ? styles.current : "") + " " + (goal.complete ? styles.finished : "")}>
                                    {index + 1}. {goal.goalText}
                                </li>
                            )
                        }
                    </ol>
                </div>
                <div className={styles.timersPane}>
                    <h1 className={styles.timersSectionHeader}>Timers</h1>
                    {timers.map(({ name, timer }, index) =>
                        <p key={index} className={styles.timer + " " + (getRemainingTime(timer).getMilliseconds() == 0 ? styles.finished : "")}>{name}: {getRemainingTime(timer).toLocaleTimeString([], {
                            minute: 'numeric',
                            second: 'numeric'
                        }).replace(/^0/, '')}
                            <button onClick={() => { resetTimerAndRefresh(timer) }} className={styles.timerOverlay}>
                                <svg fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="35px" width="35px" xmlns="http://www.w3.org/2000/svg"><path d="M10 2h4"></path><path d="M12 14v-4"></path><path d="M4 13a8 8 0 0 1 8-7 8 8 0 1 1-5.3 14L4 17.6"></path><path d="M9 17H4v5"></path></svg>
                            </button>
                        </p>
                    )}

                </div>

            </div>
            <div className={styles.workPaneColumn}>
                <div className={styles.thoughtsPane}>
                    <h1 className={styles.thoughtsSectionHeader}>Thoughts</h1>
                    <p>Have a random thought?</p>
                    <p>If it’s not immediately important write it here and save it for later!</p>
                    <form onSubmit={(onThoughtSubmission)} className={styles.thoughtForm}>
                        <input className={styles.thoughtInput + " capsule"} placeholder='Thoughts go here!' type="text" ref={thoughtFieldRef} />
                        <input className={styles.thoughtSubmit + " capsule button"} type="submit" value="Save!" />
                    </form>
                </div>
                {startTime &&
                    <div className={styles.stopwatchPane}>
                        <p className={styles.stopwatchHeader}>You’ve been working for...</p>
                        <p className={styles.stopwatchText}>{
                            new Date(Date.now() - startTime.getTime()).toLocaleTimeString([], {
                                minute: 'numeric',
                                second: 'numeric'
                            }).replace(/^0/, '')}
                        </p>
                        <p className={styles.encouragementText}>
                            Keep at it!! <span onClick={bark}>🐶</span>
                        </p>
                        <button onClick={sessionContext.goToNextPage} className="capsule main-button">
                            End Session!
                        </button>
                    </div>}
            </div>
        </div>
    )
}

export default Work