import React, { createContext, useContext, useMemo, useState } from "react";

export interface Timer {
    durationSeconds: number,
    timeStarted?: Date,
    notificationSent: boolean
}

export interface Goal {
    goalText: string,
    complete: boolean
}

export interface SessionContext {
    goals: Goal[],
    waterTimer: Timer,
    snackTimer: Timer,
    standTimer: Timer
    startTime?: Date
    thoughts: string[],
    goToNextPage?: () => void
}

interface SessionContextType {
    sessionContext: SessionContext;
    setSessionContext: React.Dispatch<React.SetStateAction<SessionContext>>;
}

export const SessionContext = createContext<SessionContextType | null>(null);

export const SessionContextProvider = ({ children }: React.PropsWithChildren) => {
    const [sessionContext, setSessionContext] = useState({
        goals: [] as Goal[],
        waterTimer: { durationSeconds: 20 * 60, notificationSent: false },
        snackTimer: { durationSeconds: 5 * 60, notificationSent: false },
        standTimer: { durationSeconds: 30 * 60, notificationSent: false },
        thoughts: [] as string[],
    });

    const value = useMemo(() => {
        console.log("Session Context Change");
        console.log(sessionContext)
        return { sessionContext, setSessionContext }
    }, [sessionContext])

    return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
    const context = useContext(SessionContext);
    if (!context) {
        throw new Error("useSession must be used within a SessionContext provider");
    }
    return context;
}

export function getRemainingTime(timer: Timer) {
    const timeStarted = timer.timeStarted ?? new Date(Date.now())
    const endTime = timeStarted.valueOf() + timer.durationSeconds * 1000;
    return new Date(Math.max(0, endTime - Date.now()))
}

export function resetTimer(timer: Timer) {
    timer.timeStarted = new Date(Date.now())
    return { ...timer }
}