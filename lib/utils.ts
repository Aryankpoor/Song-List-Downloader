export const getDeadlineStatus = (deadlineString: string | null) => {
  if (!deadlineString) return null
  const now = new Date("2025-09-22T13:53:00Z")
  const deadline = new Date(deadlineString)
  const diffTime = deadline.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return { text: `Overdue by ${Math.abs(diffDays)} days`, color: "red", days: diffDays }
  if (diffDays <= 0) return { text: "Due Today", color: "red", days: 0 }
  if (diffDays <= 7) return { text: `Due in ${diffDays} days`, color: "orange", days: diffDays }
  return { text: `Due in ${diffDays} days`, color: "gray", days: diffDays }
}

export const getPriorityScore = (doc: any) => {
  let score = 0
  if (doc.tags.includes("Urgent")) score += 100
  if (doc.tags.includes("Safety")) score += 10
  const deadlineStatus = getDeadlineStatus(doc.deadline)
  if (deadlineStatus) {
    score += Math.max(0, 50 - deadlineStatus.days * 5)
  }
  return score
}

export function cn(...classes: string[]) {
  return classes.filter(Boolean).join(" ")
}
