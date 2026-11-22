const fs = require('fs');

let content = '';

// Section 1: Imports, Constants, Helpers
content += `import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Heart, MessageCircle, CheckClock, Mail, Users, Phone,
  EyeOff, RefreshCw, AlertTriangle,
} from "lucide-react"

const API = "http://localhost:8000/api/v1"
const CURRENT_USER_ID = "2e4976b6-c894-4216-aae1-a80075140990"
const PARTNER_ID = "bb3ac8e0-cc35-44d8-8522-b4f26e2564bb"
const PARTNER_NAME = "Manahil"
const MY_NAME = "Abrar"

const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({
  Authorization: \`Bearer \${token()}\`,
  "Content-Type": "application/json",
})

const TABS = [
  { id: "mood", label: "💭 Mood", icon: Heart },
  { id: "talk", label: "🗣 Talk", icon: MessageCircle },
  { id: "checkin", label: "❤️ Check-in", icon: CheckClock },
  { id: "appreciation", label: "🙏 Appreciation", icon: Mail },
  { id: "misunderstanding", label: "🤝 Misunderstanding", icon: Users },
  { id: "bothered", label: "😔 Bothered Me", icon: Phone },
  { id: "apology", label: "📝 Apology", icon: Mail },
  { id: "invisible", label: "🌙 Invisible Mode", icon: EyeOff },
]

const MOOD_EMOJIS = {
  happy: "😊", loved: "💕", peaceful: "😌",
  sad: "😢", frustrated: "😤", anxious: "😰",
  tired: "😴", unwell: "🤒", numb: "😶", excited: "🤩",
}

const MOOD_LIST = Object.entries(MOOD_EMOJIS)

const pageVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
}

const listStagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.12, ease: "easeOut" } },
}

const cardItem = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

function formatLoggedAt(iso) {
  if (!iso) return ""
  try { return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) }
  catch { return "" }
}

function formatDate(iso) {
  if (!iso) return ""
  try { return new Date(iso).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) }
  catch { return "" }
}

function asArray(data) {
  if (!data) return []
  return Array.isArray(data) ? data : (data.data || [])
}

function extractMood(obj) {
  if (!obj || typeof obj !== "object") return null
  return { mood: obj.mood, logged_at: obj.logged_at || obj.created_at || obj.timestamp || null, note: obj.note || null }
}

export default function RelationshipCare() {`;

fs.writeFileSync('E:\\Our-World\\frontend\\src\\pages\\RelationshipCare.jsx', content, 'utf8');
console.log('Section 1 done. Length:', content.length);
