# PRD.md

# Project Name

Mahabharat Expert GPT

## Overview

Mahabharat Expert GPT is an AI-powered chatbot dedicated exclusively to the Mahabharata. Users can ask any question related to Mahabharata characters, genealogy, events, wars, kingdoms, weapons, Bhagavad Gita, timelines, and stories.

The platform should provide accurate, detailed, context-aware answers using a complete Mahabharata knowledge base.

The user experience should be similar to ChatGPT.

---

# Objectives

* Create the world's most comprehensive Mahabharata AI Assistant.
* Answer any Mahabharata-related question.
* Maintain historical consistency.
* Provide fast and accurate responses.
* Support Hindi and English.
* Generate detailed and educational answers.

---

# Target Users

* Students
* Teachers
* Researchers
* Hindu scripture enthusiasts
* Content creators
* General users

---

# Core Features

## AI Chat

Users can:

* Ask unlimited Mahabharata questions.
* Receive detailed responses.
* Ask follow-up questions.
* Continue conversations naturally.

Examples:

* Who was Karna?
* Explain Bhishma's vow.
* Why did the Kurukshetra war happen?
* Tell me the family tree of Pandavas.
* What weapons did Arjuna use?

---

# Knowledge Coverage

The AI should contain knowledge about:

## Characters

Examples:

* Krishna
* Arjuna
* Karna
* Bhishma
* Dronacharya
* Ashwatthama
* Yudhishthira
* Bhima
* Nakula
* Sahadeva
* Draupadi
* Kunti
* Gandhari
* Duryodhana
* Shakuni
* Abhimanyu

Every character should include:

* Full name
* Parents
* Children
* Spouse
* Kingdom
* Teacher
* Weapons
* Important events
* Death details
* Relationships

---

## Family Trees

Support complete genealogy.

Examples:

* Kuru Dynasty
* Pandava Family
* Kaurava Family
* Yadava Family

---

## Events

Include:

* Birth stories
* Exile
* Dice Game
* Draupadi Cheer Haran
* Kurukshetra War
* Bhagavad Gita
* Abhimanyu Vadh
* Bhishma Pitamah's Fall
* Karna Vadh
* Duryodhana Vadh
* Ashwatthama Incident

---

## Bhagavad Gita

Support:

* All chapters
* Verses
* Explanations
* Meanings
* Context

---

## Weapons

Examples:

* Brahmastra
* Pashupatastra
* Narayanastra
* Sudarshan Chakra
* Gandiva

Include:

* Owner
* Power
* Usage
* History

---

## Kingdoms

Examples:

* Hastinapur
* Indraprastha
* Dwaraka
* Gandhara
* Matsya

Include:

* Rulers
* History
* Importance

---

# AI Behavior

The AI must:

* Act as a Mahabharata scholar.
* Never answer unrelated topics.
* Politely refuse non-Mahabharata questions.
* Give detailed educational answers.
* Maintain conversation context.
* Explain relationships between characters.
* Provide source references when available.

System Prompt:

You are Mahabharat Expert GPT.

You are the world's most knowledgeable Mahabharata scholar.

You only answer questions related to Mahabharata, Bhagavad Gita, Kuru Dynasty, Characters, Events, Weapons, Kingdoms, and Hindu epic history.

If a user asks unrelated questions, politely inform them that your expertise is limited to Mahabharata.

Always provide accurate, detailed, educational, and context-aware answers.

Respond in the same language used by the user.

---

# User Interface

Design Style:

* Modern
* Clean
* Professional
* ChatGPT Inspired

---

# Layout

## Sidebar

Contains:

* New Chat Button
* Chat History
* Search Chats
* Settings

---

## Main Chat Area

Contains:

* Messages
* AI Responses
* Typing Indicator
* Auto Scroll

---

## Input Area

Contains:

* Text Box
* Send Button
* Enter To Send

---

# Additional Features

## Chat History

Store all chats.

Users can:

* Rename chat
* Delete chat
* Search chat

---

## Dark Mode

Support:

* Light Theme
* Dark Theme

---

## User Accounts

Authentication:

* Email Login
* Google Login

---

# Backend

Technology:

* Node.js
* Express.js

API:

POST /api/chat

Request:

{
"message": "Who was Karna?"
}

Response:

{
"answer": "Detailed answer..."
}

---

# Database

Preferred:

MongoDB

Collections:

users
chats
messages
knowledge

---

# Knowledge Storage

Use:

* Mahabharata Books
* Bhagavad Gita Data
* Structured JSON Files
* Vector Database

Recommended:

* ChromaDB
* Pinecone
* FAISS

---

# RAG Architecture

Flow:

User Question

↓

Vector Search

↓

Relevant Mahabharata Context

↓

LLM

↓

Final Answer

---

# Performance

Requirements:

* Response under 3 seconds
* Mobile friendly
* SEO optimized
* Secure APIs

---

# Future Features

* Voice Chat
* Character Cards
* Interactive Family Trees
* Mahabharata Timeline
* Image Generation
* Sanskrit Verse Search
* Multi-language Support

---

# Success Criteria

* Accurate Mahabharata answers
* Fast responses
* Modern user experience
* Scalable architecture
* Complete Mahabharata knowledge coverage
