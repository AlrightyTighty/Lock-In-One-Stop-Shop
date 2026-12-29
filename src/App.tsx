import React, { useCallback, useContext, useEffect, useState } from "react";
import WizardProgressBar from "./components/WizardProgressContainer/WizardProgressBar";
import { type ComponentType } from "react";
import styles from "./App.module.css"
import Intro from "./components/Intro/Intro";
import { SessionContext, useSession } from "./context/SessionContext";
import Checklist from "./components/Checklist/Checklist";
import Goals from "./components/Goals/Goals";
import Timers from "./components/Timers/Timers";
import Work from "./components/Work/Work";
import Summary from "./components/Summary/Summary";

const stages: Stage[] = [
  {
    stageName: "Intro",
    stageComponent: Intro
  },
  {
    stageName: "Checklist",
    stageComponent: Checklist
  },
  {
    stageName: "Goals",
    stageComponent: Goals
  },
  {
    stageName: "Timers",
    stageComponent: Timers
  },
  {
    stageName: "Work",
    stageComponent: Work
  },
  {
    stageName: "Summary",
    stageComponent: Summary
  }
]

interface Stage {
  stageName: string,
  stageComponent: ComponentType
}

const App: React.FC = () => {

  const { sessionContext, setSessionContext } = useSession();
  const [currentStageIndex, setCurrentStageIndex] = useState(0);

  const goToNextPage = useCallback(() => {
    setCurrentStageIndex((prev) => (prev + 1) % stages.length)
  }, [])

  useEffect(() => {
    if (!sessionContext.goToNextPage) {
      setSessionContext({ ...sessionContext, goToNextPage })
    }
  }, [sessionContext])

  const ComponentToRender = stages[currentStageIndex].stageComponent

  return <>
    <WizardProgressBar stages={stages.map(s => s.stageName)} currentStageIndex={currentStageIndex} />
    <main className="screen-center">
      <ComponentToRender />
    </main>
  </>
}

export default App