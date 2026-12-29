import React, { useEffect, useRef, useState } from 'react'
import styles from "./Goals.module.css"
import { useSession, type Goal } from '../../context/SessionContext';

const goalExamples: readonly string[] = [
    "Apply to 3 job or internship postings",
    "Find 5 roles you'd actually want and save the links in one list",
    "Tailor your resume to one specific job posting and export it as a PDF",
    "Rewrite 3 resume bullets to include a measurable result",
    "Write and proofread one cover letter",
    "Update your LinkedIn headline, About section, and most recent experience",
    "Message 2 alumni or recruiters on LinkedIn",
    "Send follow-up emails for 2 applications you haven't heard back on",
    "Update your job tracker with the current status of every application",
    "Write out answers to 3 common behavioral interview questions",
    "Practice your 60-second 'tell me about yourself' out loud 5 times",
    "Research one company and write down 3 questions to ask in an interview",
    "Solve 2 LeetCode easy problems",
    "Solve 1 LeetCode medium, or study the solution after 45 minutes",
    "Re-solve 2 problems you previously got stuck on without looking at notes",
    "Complete one timed 45-minute mock coding assessment",
    "Implement a hash map from scratch and test it with 5 cases",
    "Write a one-page summary of one system design topic",
    "Finish one problem from a current assignment",
    "Start an assignment by reading the prompt and listing every step it needs",
    "Review one lecture and write a half-page summary",
    "Make 20 flashcards for your next exam",
    "Complete one set of practice problems and check your answers",
    "Read one assigned chapter or paper and write 5 takeaways",
    "Add every deadline from one syllabus to your calendar",
    "Write a README for one GitHub project with setup steps and a screenshot",
    "Fix one bug in a personal project and push the commit",
    "Build and commit one small feature for a personal project",
    "Write 5 unit tests for an existing project",
    "Deploy one project and add the live link to your resume or portfolio",
    "Wash, dry, fold, and put away one load of laundry",
    "Change your sheets and pillowcases",
    "Wash all the dishes and wipe down the counters",
    "Clean the bathroom sink, toilet, and mirror",
    "Vacuum or sweep one room",
    "Clear everything off your desk and wipe it down",
    "Take out all the trash and recycling and replace the bags",
    "Throw out expired food and wipe down the fridge shelves",
    "Fill one bag with clothes to donate",
    "Cook one full meal and eat it",
    "Prep 3 lunches for the week and put them in the fridge",
    "Plan 4 dinners and write the grocery list",
    "Complete one grocery trip and put everything away",
    "Shower, wash your hair, and put on clean clothes",
    "Do your full skincare routine, then brush and floss",
    "Trim and file your nails",
    "Take a 20-minute walk outside",
    "Schedule one appointment you've been putting off",
    "Reply to 5 emails or messages you've been avoiding",
    "Pay one bill and check the due dates on the rest"
]

const Goals = () => {
    const { sessionContext, setSessionContext } = useSession();
    const firstGoalRef = useRef<HTMLInputElement | null>(null)
    const secondGoalRef = useRef<HTMLInputElement | null>(null);
    const thirdGoalRef = useRef<HTMLInputElement | null>(null);

    const [isButtonActive, setButtonActive] = useState<boolean>(false);

    const [placeholders] = useState(() => {
        const chosen = [];
        const examples = [...goalExamples]
        for (let i = 0; i < 3; i++) {
            const k = Math.floor((Math.random() * examples.length))
            chosen.push(examples[k])
            examples.splice(k, 1);
        }

        return chosen;
    })

    const completeSection = () => {
        if (!sessionContext.goToNextPage || !firstGoalRef.current || !secondGoalRef.current || !thirdGoalRef.current)
            return;

        const goals = [firstGoalRef, secondGoalRef, thirdGoalRef]
            .map(gr => gr.current)
            .filter(r => r != null)
            .filter(r => r.value != "")
            .map(r => ({ goalText: r.value, complete: false } as Goal))

        setSessionContext({
            ...sessionContext, goals
        })

        sessionContext.goToNextPage();
    }

    return (
        <section className={styles.goalsSection}>
            <h1 className="title-text">
                Goals
            </h1>
            <p className="body-text center">
                Let’s orient this session toward achieving something real and specific.
            </p>
            <p className="body-text center">
                Enter up to three goals to cover this session. These goals should have a defined finishing step and be realistic. (e.g, finish next 10 AWS course lectures)
            </p>
            <h2 className={styles.goalsListHeader}>
                Top 3 Goals
            </h2>
            <ol className={styles.goalsList}>
                <li className={styles.goals}>
                    <p className={styles.goalMarker}>1.</p>
                    <input type="text" onChange={(event) => {
                        setButtonActive(event.target.value != "")
                    }} ref={firstGoalRef} placeholder={placeholders[0]} />
                </li>
                <li className={styles.goals}>
                    <p className={styles.goalMarker}>2.</p>
                    <input type="text" ref={secondGoalRef} placeholder={placeholders[1]} />
                </li>
                <li className={styles.goals}>
                    <p className={styles.goalMarker}>3.</p>
                    <input type="text" ref={thirdGoalRef} placeholder={placeholders[2]} />
                </li>
            </ol>

            <button disabled={!isButtonActive} onClick={completeSection} className="capsule main-button">
                Continue!
            </button>
        </section>

    )
}


export default Goals