import { SITE_URL } from "@/lib/site"

export const ROBOTS_PATH = "/robot-training-data"
export const ROBOTS_URL = `${SITE_URL}${ROBOTS_PATH}`
export const ROBOTS_TITLE = "Robot training data: who records it, who buys it, who gets paid"
export const ROBOTS_PITCH =
  "Egocentric video filmed in Manila homes, teleoperators for Japanese stores, capture centres in China. A sourced map of who records robot training data, who buys it, and what the sources can and can't prove."
export const ROBOTS_UPDATED = "2026-12-13"

/** The Substack essay the map belongs to. Left empty until it's published, so the page shows no link. */
export const SUBSTACK_URL: string | null = null

/** Short answers to what people search for, built only from the records. `cites` are record or pay-and-rights ids. */
export type Faq = { q: string; a: string; cites: string[] }

export const FAQ: Faq[] = [
  {
    q: "Who collects robot training data?",
    a: "Three kinds of people show up in the records. Contributors film their own chores or work with head cameras, like Flipside's 600-plus contributors in Metro Manila or market vendors in Bengaluru. Remote operators drive robots or step in when they get stuck, like the Manila staff who support Japanese convenience-store robots. And staff at hotels, factories and warehouses demonstrate tasks on the job, as banquet workers at Lotte Hotels in Seoul did.",
    cites: ["A01", "A19", "B68", "A16"],
  },
  {
    q: "How much are people paid to record robot training data?",
    a: "Almost no company publishes it. The figures in the records are quoted rates, not take-home pay: US$3 and then US$2 per accepted hour in one Chilean worker's account, US$3.60 per approved hour in a Philippine listing, and about US$2.60 an hour reported by one worker in Karur. In the one detailed worker account, setup, retakes and uploads were unpaid, so pay per hour actually worked was lower.",
    cites: ["L01", "P04", "B06"],
  },
  {
    q: "What is robot teleoperation?",
    a: "A person controls a robot from somewhere else, either to show it a task or to rescue it when it fails. Telexistence says the interventions its Manila operators make for Japanese stores also feed its robot models. SpeechOcean says an eight-hour teleoperation shift yields about two or more valid hours of real-robot data.",
    cites: ["B68", "P06"],
  },
  {
    q: "How do humanoid robots learn?",
    a: "Mostly by copying people. Developers train models on recordings of humans doing tasks, such as first-person video and data from sensor gloves, and on recordings of robots driven by remote operators. Simulation and synthetic data fill some of the gaps.",
    cites: ["B31", "B32", "B27"],
  },
  {
    q: "Are robots taking jobs?",
    a: "The records point both ways. An automated grocery site that closed in Groveland, Florida listed 943 affected workers, and Melbourne warehouse workers took home much less after their site shut. But Canadian manufacturers that adopted robots grew non-owner jobs and payroll, and Japanese care homes that adopted robots kept more staff. It depends on the task, the firm and who handles the exceptions.",
    cites: ["L04", "L05", "L09", "L11"],
  },
]
