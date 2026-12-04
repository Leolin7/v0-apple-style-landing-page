import { supabase } from "@/lib/supabase"

export type TriggerType = "shortVideos" | "messages" | "work" | "ai" | "anxiety" | "boredom" | "world"
export type SessionStatus = "completed" | "finished_early" | "pulled_away"

export interface Session {
  id: string
  date: string
  duration: number // in minutes (for stats)
  durationSeconds?: number // actual elapsed seconds (for display)
  trigger: TriggerType
  completed: boolean
  pulledAwayCount: number
  status?: SessionStatus
}

export interface SupabaseSession {
  id: string
  user_id: string
  start_timestamp: string
  end_timestamp: string
  actual_elapsed_seconds: number
  selected_duration_seconds: number
  trigger: TriggerType
  status: SessionStatus
  created_at?: string
}

export interface UserStats {
  totalMinutes: number
  totalSeconds: number // exact elapsed seconds (for display); totals must not round to minutes
  todayMinutes: number
  weekMinutes: number
  completedBlocks: number
  triggerCounts: Record<TriggerType, number>
  sessions: Session[]
}

const STORAGE_KEY = "stayalone_stats"
const VISITOR_KEY = "stayalone_visitor"
const USER_KEY = "stayalone_user"

export interface UserAccount {
  id: string
  email: string
  passwordHash: string // Simple hash for mock auth
  createdAt: string
}

// Supabase session functions
export async function saveSessionToSupabase(
  startTimestamp: Date,
  endTimestamp: Date,
  actualElapsedSeconds: number,
  selectedDurationSeconds: number,
  trigger: TriggerType,
  status: SessionStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get current user from Supabase Auth
    const { data: userData, error: userError } = await supabase.auth.getUser()
    
    console.log("[v0] Current user id:", userData?.user?.id)
    
    if (userError || !userData.user) {
      console.log("[v0] No authenticated user found:", userError)
      return { success: false, error: "Not authenticated" }
    }

    const sessionPayload = {
      user_id: userData.user.id,
      start_timestamp: startTimestamp.toISOString(),
      end_timestamp: endTimestamp.toISOString(),
      actual_elapsed_seconds: actualElapsedSeconds,
      selected_duration_seconds: selectedDurationSeconds,
      trigger,
      status,
    }

    console.log("[v0] Session payload before insert:", sessionPayload)

    const { data, error } = await supabase
      .from("stay_alone_sessions")
      .insert(sessionPayload)
      .select()

    if (error) {
      console.log("[v0] Supabase insert error:", error)
      return { success: false, error: error.message }
    }

    console.log("[v0] Supabase insert result:", data)
    return { success: true }
  } catch (err) {
    console.log("[v0] Unexpected error saving session:", err)
    return { success: false, error: "Unexpected error" }
  }
}

export async function loadSessionsFromSupabase(): Promise<{
  sessions: Session[]
  error?: string
}> {
  try {
    // Get current user from Supabase Auth
    const { data: userData, error: userError } = await supabase.auth.getUser()
    
    if (userError || !userData.user) {
      console.log("[v0] No authenticated user for loading sessions:", userError)
      return { sessions: [], error: "Not authenticated" }
    }

    const { data, error } = await supabase
      .from("stay_alone_sessions")
      .select("*")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false })

    if (error) {
      console.log("[v0] Supabase load error:", error)
      return { sessions: [], error: error.message }
    }

    console.log("[v0] Number of records loaded into My Space:", data?.length || 0)

    // Convert Supabase sessions to local Session format
    const sessions: Session[] = (data || []).map((s: SupabaseSession) => ({
      id: s.id,
      date: s.end_timestamp,
      duration: Math.floor(s.actual_elapsed_seconds / 60) || 1,
      durationSeconds: s.actual_elapsed_seconds,
      trigger: s.trigger,
      completed: s.status === "completed" || s.status === "finished_early",
      pulledAwayCount: 0,
      status: s.status,
    }))

    return { sessions }
  } catch (err) {
    console.log("[v0] Unexpected error loading sessions:", err)
    return { sessions: [], error: "Unexpected error" }
  }
}

export function buildStatsFromSessions(sessions: Session[]): UserStats {
  const stats = getDefaultStats()
  stats.sessions = sessions

  sessions.forEach((session) => {
    if (session.completed) {
      stats.totalMinutes += session.duration
      stats.totalSeconds += session.durationSeconds ?? session.duration * 60
      stats.completedBlocks += 1
      stats.triggerCounts[session.trigger] = (stats.triggerCounts[session.trigger] || 0) + 1
    }
  })

  // Recalculate today/week stats
  return recalculateStats(stats)
}

export async function checkSupabaseAuth(): Promise<{ isSignedIn: boolean; userId?: string }> {
  try {
    const { data: userData, error } = await supabase.auth.getUser()
    if (error || !userData.user) {
      return { isSignedIn: false }
    }
    return { isSignedIn: true, userId: userData.user.id }
  } catch {
    return { isSignedIn: false }
  }
}

export async function signOutSupabase(): Promise<void> {
  await supabase.auth.signOut()
}

export function getDefaultStats(): UserStats {
  return {
    totalMinutes: 0,
    totalSeconds: 0,
    todayMinutes: 0,
    weekMinutes: 0,
    completedBlocks: 0,
    triggerCounts: {
      shortVideos: 0,
      messages: 0,
      work: 0,
      ai: 0,
      anxiety: 0,
      boredom: 0,
      world: 0,
    },
    sessions: [],
  }
}

function isToday(dateStr: string): boolean {
  const date = new Date(dateStr)
  const today = new Date()
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  )
}

function isThisWeek(dateStr: string): boolean {
  const date = new Date(dateStr)
  const today = new Date()
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
  return date >= weekAgo && date <= today
}

export function recalculateStats(stats: UserStats): UserStats {
  let todayMinutes = 0
  let weekMinutes = 0

  stats.sessions.forEach((session) => {
    if (session.completed) {
      if (isToday(session.date)) {
        todayMinutes += session.duration
      }
      if (isThisWeek(session.date)) {
        weekMinutes += session.duration
      }
    }
  })

  return {
    ...stats,
    todayMinutes,
    weekMinutes,
  }
}

export function loadStats(): UserStats {
  if (typeof window === "undefined") return getDefaultStats()
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return getDefaultStats()
    
    const stats = JSON.parse(stored) as UserStats
    // Stats saved before totalSeconds existed lack the field; adding to
    // undefined gives NaN, which My Space showed as its total. Rebuild it
    // from the sessions so old spaces stay correct.
    if (!Number.isFinite(stats.totalSeconds)) {
      stats.totalSeconds = (stats.sessions ?? []).reduce((sum, s) => {
        if (!s.completed) return sum
        const secs = s.durationSeconds ?? s.duration * 60
        return sum + (Number.isFinite(secs) ? secs : 0)
      }, 0)
    }
    return recalculateStats(stats)
  } catch {
    return getDefaultStats()
  }
}

export function saveStats(stats: UserStats): void {
  if (typeof window === "undefined") return
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch {
    // Storage full or unavailable
  }
}

// Local recording cap for users who haven't saved their space (not logged in).
// Once they've genuinely accumulated something, local recording stops — the
// invitation to "let the stars linger" (register) takes over.
export const LOCAL_CAP_BLOCKS = 8
export const LOCAL_CAP_MINUTES = 30

export function isLocalCapReached(stats: UserStats): boolean {
  return stats.completedBlocks >= LOCAL_CAP_BLOCKS && stats.totalMinutes >= LOCAL_CAP_MINUTES
}

export function addSession(
  duration: number,
  trigger: TriggerType,
  completed: boolean,
  pulledAwayCount: number,
  durationSeconds?: number,
  isLoggedIn = false
): UserStats {
  const stats = loadStats()

  // If not logged in and the local cap is reached, stop recording new sessions.
  // The session still "happened" (the timer worked) — it just isn't added to the
  // local space. Registering lifts the cap.
  if (!isLoggedIn && isLocalCapReached(stats)) {
    return stats
  }

  const now = new Date().toISOString()

  const session: Session = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    date: now,
    duration,
    durationSeconds,
    trigger,
    completed,
    pulledAwayCount,
  }

  stats.sessions.unshift(session)

  if (completed) {
    stats.totalMinutes += duration
    stats.totalSeconds += durationSeconds ?? duration * 60
    stats.completedBlocks += 1
    stats.triggerCounts[trigger] = (stats.triggerCounts[trigger] || 0) + 1
  }

  const updatedStats = recalculateStats(stats)
  saveStats(updatedStats)
  return updatedStats
}

export function getMostCommonTrigger(stats: UserStats): TriggerType | null {
  let maxCount = 0
  let mostCommon: TriggerType | null = null
  
  Object.entries(stats.triggerCounts).forEach(([trigger, count]) => {
    if (count > maxCount) {
      maxCount = count
      mostCommon = trigger as TriggerType
    }
  })
  
  return mostCommon
}

export function hasVisited(): boolean {
  if (typeof window === "undefined") return false
  return localStorage.getItem(VISITOR_KEY) === "true"
}

export function markVisited(): void {
  if (typeof window === "undefined") return
  localStorage.setItem(VISITOR_KEY, "true")
}

// Simple hash function for mock auth (not secure, just for demo)
function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}

export function createAccount(email: string, password: string): { success: boolean; error?: string } {
  if (typeof window === "undefined") return { success: false, error: "Not available" }
  
  try {
    // Check if user already exists
    const existingUser = localStorage.getItem(USER_KEY)
    if (existingUser) {
      const user = JSON.parse(existingUser) as UserAccount
      if (user.email === email) {
        return { success: false, error: "Account already exists" }
      }
    }
    
    const user: UserAccount = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email,
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
    }
    
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    return { success: true }
  } catch {
    return { success: false, error: "Failed to create account" }
  }
}

export function signIn(email: string, password: string): { success: boolean; error?: string } {
  if (typeof window === "undefined") return { success: false, error: "Not available" }
  
  try {
    const stored = localStorage.getItem(USER_KEY)
    if (!stored) {
      return { success: false, error: "Account not found" }
    }
    
    const user = JSON.parse(stored) as UserAccount
    if (user.email !== email) {
      return { success: false, error: "Account not found" }
    }
    
    if (user.passwordHash !== simpleHash(password)) {
      return { success: false, error: "Invalid password" }
    }
    
    return { success: true }
  } catch {
    return { success: false, error: "Failed to sign in" }
  }
}

export function signOut(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(USER_KEY)
}

export function getCurrentUser(): UserAccount | null {
  if (typeof window === "undefined") return null
  
  try {
    const stored = localStorage.getItem(USER_KEY)
    if (!stored) return null
    return JSON.parse(stored) as UserAccount
  } catch {
    return null
  }
}

export function isSignedIn(): boolean {
  return getCurrentUser() !== null
}

// ── One-time hand-off: local stars move to the account ──
// "Let the stars linger" is a promise: when a person registers or signs in,
// everything they gathered on this device is uploaded to their space, then
// removed locally so it is never uploaded twice. Anything that fails to
// upload stays here and is retried on the next signed-in visit.
//
// Reconstruction notes (local records store less than cloud ones):
// - start_timestamp is rebuilt as the record date minus elapsed time
// - the chosen arc length was never stored locally, so elapsed time stands
//   in for selected_duration_seconds
// - the stored completed flag maps to "completed" / "finished_early"
export async function migrateLocalSessionsToSupabase(): Promise<{
  migrated: number
  failed: number
}> {
  if (typeof window === "undefined") return { migrated: 0, failed: 0 }

  const stats = loadStats()
  if (stats.sessions.length === 0) return { migrated: 0, failed: 0 }

  const migratedIds = new Set<string>()
  let failed = 0

  // oldest first, so cloud timestamps read in natural order
  const oldestFirst = [...stats.sessions].reverse()
  for (const s of oldestFirst) {
    const endDate = new Date(s.date)
    const elapsedSeconds = s.durationSeconds ?? s.duration * 60
    const startDate = new Date(endDate.getTime() - elapsedSeconds * 1000)
    const status: SessionStatus = s.completed ? "completed" : "finished_early"

    const result = await saveSessionToSupabase(
      startDate,
      endDate,
      elapsedSeconds,
      elapsedSeconds,
      s.trigger,
      status
    )
    if (result.success) {
      migratedIds.add(s.id)
    } else {
      failed++
    }
  }

  if (migratedIds.size > 0) {
    // Keep only what failed to upload, rebuilding the counters from scratch
    // so the local space stays consistent. Typically nothing remains: the
    // sky is now carried by the account.
    const remaining = stats.sessions.filter((s) => !migratedIds.has(s.id))
    const fresh = getDefaultStats()
    for (const s of [...remaining].reverse()) {
      fresh.sessions.unshift(s)
      if (s.completed) {
        fresh.totalMinutes += s.duration
        fresh.totalSeconds += s.durationSeconds ?? s.duration * 60
        fresh.completedBlocks += 1
        fresh.triggerCounts[s.trigger] = (fresh.triggerCounts[s.trigger] || 0) + 1
      }
    }
    saveStats(recalculateStats(fresh))
  }

  return { migrated: migratedIds.size, failed }
}
