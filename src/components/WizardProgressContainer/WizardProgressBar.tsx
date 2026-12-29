import type React from "react"
import styles from "./WizardProgressBar.module.css"

interface WizardProgressBar {
    stages: string[],
    currentStageIndex: number
}

const WizardProgressBar: React.FC<WizardProgressBar> = ({ stages, currentStageIndex }) => {
    return (<nav className={styles.wizardProgressContainer}>
        <ol className={styles.wizardProgressBar}>
            {stages.map((stage, index) =>
                <div key={index} className={styles.wizardProgressItem}>
                    <p className={`${styles.wizardProgressStageNumber} ${index <= currentStageIndex ? styles.complete : styles.incomplete}`}>
                        {index + 1}
                    </p>
                    <p className={`${styles.wizardProgressStageName} ${index == currentStageIndex ? styles.active : styles.inactive}`}>
                        {stage}
                    </p>
                </div>)}
        </ol>
    </nav>);
}

export default WizardProgressBar