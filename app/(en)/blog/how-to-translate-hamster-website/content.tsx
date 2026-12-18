"use client";

import * as React from "react";
import Navbar from "@/sections/navbar";
import { FooterSection } from "@/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, User, Clock, Globe, BookOpen, Layers, Zap, Check, MousePointer, Languages, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { KeyTakeaways, ProsCons } from "@/app/(en)/blog/_components/graphics";

export default function HamsterWebsiteTranslationContent() {
    return (
        <div className="flex flex-col min-h-screen bg-[var(--bg)]">
            <Navbar currentPage="/blog" />

            {/* Hero Section */}
            <section className="relative w-full py-16 lg:py-24 px-6 overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-900/40 via-[var(--bg)] to-[var(--bg)] z-0 pointer-events-none" />

                <div className="relative z-10 max-w-4xl mx-auto flex flex-col gap-6 text-center lg:text-left">
                    <Badge className="w-fit mx-auto lg:mx-0 bg-[rgba(200,31,212,0.1)] text-[#C81FD4] border-[#C81FD4]/20 px-3 py-1">
                        Translation Guide
                    </Badge>

                    <h1 className="font-heading-h1 text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--text)] leading-tight">
                        How to Translate the Hamster Website Into Any Language
                    </h1>

                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-sm text-[var(--text-dim)] font-medium">
                        <div className="flex items-center gap-1"><Calendar className="w-4 h-4" /> March 30, 2026</div>
                        <div className="flex items-center gap-1"><User className="w-4 h-4" /> Funlingo Team</div>
                        <div className="flex items-center gap-1"><Clock className="w-4 h-4" /> 6 min read</div>
                    </div>
                </div>
            </section>

            <main className="w-full max-w-3xl mx-auto px-6 pb-24">
                <div className="prose prose-invert prose-lg max-w-none text-[var(--text-dim)]">

                    <KeyTakeaways items={["Funlingo translates the Hamster website while keeping both languages visible side by side, so you understand the content and learn the language at once.", "It works on HammyHome, HAMSTER Corporation's Japanese site (hamster.co.jp), the nodemedia.cn extension, and any other website.", "Click any word for native meaning, multiple translations (1/2/3/All), pronunciation audio, and example sentences.", "Save unfamiliar words to a personal vocabulary deck and review them later.", "It is free, installs in under 30 seconds, and needs no account."]} />

                    {/* Intro */}
                    <h2 className="text-2xl font-bold text-[var(--text)] mb-4">Translate the Hamster Website — Without Losing the Original Text</h2>
                    <p className="leading-relaxed text-[var(--text-dim)] mb-6">
                        The Hamster website — whether you're looking at <strong className="text-[var(--text)]">HammyHome</strong> (the viral virtual hamster simulation), <strong className="text-[var(--text)]">HAMSTER Corporation's</strong> Japanese gaming site, or any other Hamster-related page — is often in a language you don't fully understand. Traditional translators like Google Translate replace the entire page, giving you a rough translation but removing the original text completely.
                    </p>
                    <p className="lead text-xl leading-relaxed text-[var(--text)]">
                        Funlingo does it differently. It translates the Hamster website while keeping both languages visible side by side — so you can understand the content <em>and</em> learn the language at the same time.
                    </p>

                    <div className="mt-8 text-center py-8 px-6 rounded-2xl bg-[rgba(200,31,212,0.05)] border border-[#C81FD4]/20">
                        <p className="text-lg text-[var(--text)] mb-6">
                            Translate any Hamster website in seconds — free.
                        </p>
                        <a
                            href="https://chromewebstore.google.com/detail/funlingo-dual-subtitles-f/gjdpaicenfffjkgofmcjikilokigkonj?authuser=3&hl=en"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="no-underline"
                        >
                            <Button className="bg-[linear-gradient(135deg,#9A1C8E_0%,#C81FD4_100%)] h-12 px-8 rounded-full hover:scale-105 transition-transform duration-300 text-base shadow-lg shadow-purple-500/20">
                                Try Funlingo Free
                            </Button>
                        </a>
                    </div>

                    <hr className="border-[var(--border)] my-12" />

                    {/* Step by step */}
                    <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)] mb-8">How to Translate the Hamster Website (Step-by-Step)</h2>
                    <p className="text-[var(--text-dim)] mb-6">Translating any Hamster website with Funlingo takes under a minute. Here's how:</p>

                    <div className="space-y-6 relative before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-0.5 before:bg-[var(--surface-2)] mb-16">
                        {[
                            { title: "Install Funlingo Extension", desc: "Go to the Chrome Web Store and add the Funlingo extension to your browser. It's free and takes under 30 seconds — no account required." },
                            { title: "Visit the Hamster Website", desc: "Navigate to the Hamster website you want to translate — hammyhome.com, hamster.co.jp, nodemedia.cn, or any other page." },
                            { title: "Enable Page Translation", desc: "Click the Funlingo icon and turn on the Page Translation feature. Choose your preferred language for the translation." },
                            { title: "Turn On Bilingual Display", desc: "Enable the Bilingual Display option to see the original language and your translation together. Both languages appear on the same page — no switching tabs." },
                            { title: "Click Any Word for Details", desc: "Hover or click any word to see its meaning, multiple translation options (1, 2, 3, or All), pronunciation with audio, and example sentences." },
                            { title: "Save Words to Your Vocabulary", desc: "Found a useful word? Save it to your personal vocabulary list with one click. Review it later to build lasting language skills." }
                        ].map((step, i) => (
                            <div key={i} className="flex gap-6 relative">
                                <div className="w-10 h-10 rounded-full bg-[#1a1a1a] border border-[#C81FD4]/50 flex items-center justify-center text-[#C81FD4] font-bold shrink-0 z-10">
                                    {i + 1}
                                </div>
                                <div className="pt-2 text-[var(--text-dim)]">
                                    <strong className="text-[var(--text)] block mb-1">{step.title}</strong>
                                    {step.desc}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Funlingo features for translation */}
                    <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)] mb-8">Funlingo Translation Features That Work on the Hamster Website</h2>
                    <p className="text-[var(--text-dim)] mb-6">
                        Funlingo isn't just a translator — it's a language learning tool built into your browser. Here's what you get when translating the Hamster website:
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
                        <div className="bg-[var(--surface)] p-6 rounded-xl border border-[var(--border)]">
                            <Globe className="w-8 h-8 text-[#C81FD4] mb-4" />
                            <h3 className="text-xl font-bold text-[var(--text)] mb-2">Bilingual Side-by-Side Display</h3>
                            <p className="text-sm text-[var(--text-dim)]">See the original Hamster website text alongside your chosen language. Both languages appear together on the same page — no tab switching, no copy-pasting into Google Translate.</p>
                        </div>
                        <div className="bg-[var(--surface)] p-6 rounded-xl border border-[var(--border)]">
                            <MousePointer className="w-8 h-8 text-[#C81FD4] mb-4" />
                            <h3 className="text-xl font-bold text-[var(--text)] mb-2">Word-Level Popup with Native Meaning</h3>
                            <p className="text-sm text-[var(--text-dim)]">Click any word on the Hamster website to see its native meaning in a popup, plus a "View Example" button for contextual usage — a feature unique to Funlingo.</p>
                        </div>
                        <div className="bg-[var(--surface)] p-6 rounded-xl border border-[var(--border)]">
                            <Languages className="w-8 h-8 text-[#C81FD4] mb-4" />
                            <h3 className="text-xl font-bold text-[var(--text)] mb-2">Multi-Translation Selector (1/2/3/All)</h3>
                            <p className="text-sm text-[var(--text-dim)]">Don't settle for one translation. Funlingo lets you choose how many translations to see per word — 1, 2, 3, or All — giving you deeper understanding of each word's meaning.</p>
                        </div>
                        <div className="bg-[var(--surface)] p-6 rounded-xl border border-[var(--border)]">
                            <Zap className="w-8 h-8 text-[#C81FD4] mb-4" />
                            <h3 className="text-xl font-bold text-[var(--text)] mb-2">Pronunciation with Audio Playback</h3>
                            <p className="text-sm text-[var(--text-dim)]">Hear how any word is pronounced with spelled-out cues and audio playback. Especially useful for Japanese sites like hamster.co.jp where reading kanji, hiragana, and katakana can be challenging.</p>
                        </div>
                        <div className="bg-[var(--surface)] p-6 rounded-xl border border-[var(--border)]">
                            <BookOpen className="w-8 h-8 text-[#C81FD4] mb-4" />
                            <h3 className="text-xl font-bold text-[var(--text)] mb-2">Inline Native Meaning for Hard Words</h3>
                            <p className="text-sm text-[var(--text-dim)]">Funlingo automatically shows bracketed native meanings for difficult words directly in the text — so you don't even need to click. You understand tricky vocabulary at a glance.</p>
                        </div>
                        <div className="bg-[var(--surface)] p-6 rounded-xl border border-[var(--border)]">
                            <Layers className="w-8 h-8 text-[#C81FD4] mb-4" />
                            <h3 className="text-xl font-bold text-[var(--text)] mb-2">Save-to-Vocab & Review Deck</h3>
                            <p className="text-sm text-[var(--text-dim)]">Save any word from the Hamster website to your personal vocabulary list. Funlingo includes a built-in review deck so you can revisit and retain what you've learned.</p>
                        </div>
                        <div className="bg-[var(--surface)] p-6 rounded-xl border border-[var(--border)]">
                            <Eye className="w-8 h-8 text-[#C81FD4] mb-4" />
                            <h3 className="text-xl font-bold text-[var(--text)] mb-2">Click-for-Context AI Explanations</h3>
                            <p className="text-sm text-[var(--text-dim)]">When a word or phrase is ambiguous, click for AI-powered explanations that include phrase-level context, grammar notes, and usage examples — not just a dictionary definition.</p>
                        </div>
                        <div className="bg-[var(--surface)] p-6 rounded-xl border border-[var(--border)]">
                            <Check className="w-8 h-8 text-[#C81FD4] mb-4" />
                            <h3 className="text-xl font-bold text-[var(--text)] mb-2">Privacy-First & Lightweight</h3>
                            <p className="text-sm text-[var(--text-dim)]">Funlingo runs as a lightweight Chrome extension with explicit permission controls. Your browsing data stays private — no data selling, no heavy background processes.</p>
                        </div>
                    </div>

                    {/* Which Hamster websites */}
                    <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)] mb-6">Which Hamster Websites Can You Translate with Funlingo?</h2>
                    <p className="text-[var(--text-dim)] mb-6">
                        Funlingo works on <strong className="text-[var(--text)]">any website</strong> — but here are the most popular Hamster websites people are translating right now:
                    </p>

                    <div className="space-y-6 mb-16">
                        <div className="border-l-4 border-orange-400 pl-6 py-2">
                            <h3 className="text-xl font-semibold text-[var(--text)] mt-0 mb-2">HammyHome (hammyhome.com)</h3>
                            <p className="text-[var(--text-dim)] m-0">
                                The viral virtual hamster simulation where you design cages, add accessories, and care for up to 10 hamsters. The interface is in English, but its community spans Chinese, Japanese, Korean, and European languages. Funlingo lets non-English speakers understand every menu, tooltip, and instruction while picking up English vocabulary naturally.
                            </p>
                        </div>
                        <div className="border-l-4 border-purple-400 pl-6 py-2">
                            <h3 className="text-xl font-semibold text-[var(--text)] mt-0 mb-2">HAMSTER Corporation (hamster.co.jp)</h3>
                            <p className="text-[var(--text-dim)] m-0">
                                The Japanese gaming company known for retro game re-releases. Their site is primarily in Japanese — perfect for language learners who want to read game announcements, release notes, and news with bilingual display. Funlingo shows Japanese text alongside your native language, with pronunciation audio for every word.
                            </p>
                        </div>
                        <div className="border-l-4 border-blue-400 pl-6 py-2">
                            <h3 className="text-xl font-semibold text-[var(--text)] mt-0 mb-2">Hamster Translation Extension (nodemedia.cn)</h3>
                            <p className="text-[var(--text-dim)] m-0">
                                A new AI-powered translation extension with its site in Chinese. If you want to evaluate this tool but can't read Chinese, Funlingo translates the page bilingually — and you learn Chinese vocabulary in the process.
                            </p>
                        </div>
                        <div className="border-l-4 border-green-400 pl-6 py-2">
                            <h3 className="text-xl font-semibold text-[var(--text)] mt-0 mb-2">Any Other Website</h3>
                            <p className="text-[var(--text-dim)] m-0">
                                Funlingo isn't limited to Hamster websites. Once installed, you can translate <em>any</em> website in any language — news sites, blogs, documentation, forums, social media pages, and more.
                            </p>
                        </div>
                    </div>

                    {/* Why Funlingo vs Google Translate */}
                    <div className="bg-gradient-to-br from-[#C81FD4]/20 to-transparent p-8 rounded-xl border border-[#C81FD4]/20 mb-16">
                        <h2 className="text-2xl font-bold text-[var(--text)] mb-6 mt-0">Funlingo vs. Google Translate for the Hamster Website</h2>
                        <p className="text-[var(--text-dim)] mb-6">Google Translate is great for quick comprehension, but Funlingo is built for understanding <em>and</em> learning.</p>

                        <ProsCons proLabel="Funlingo" conLabel="Google Translate" pros={["Shows both languages side by side", "Multiple translations (1/2/3/All) per word", "Per-word pronunciation with audio playback", "Click any word for AI context, examples, and grammar", "Built-in save-to-vocab with review deck"]} cons={["Replaces the original text completely", "One translation per word", "No pronunciation or audio", "No word-level explanations", "No vocabulary saving"]} />

                        <div className="space-y-4">
                            {[
                                { google: "Replaces original text completely", funlingo: "Shows both languages side by side" },
                                { google: "One translation per word", funlingo: "Multiple translations (1/2/3/All) per word" },
                                { google: "No pronunciation or audio", funlingo: "Per-word pronunciation with audio playback" },
                                { google: "No word-level explanations", funlingo: "Click any word for AI context, examples, grammar" },
                                { google: "No vocabulary saving", funlingo: "Built-in save-to-vocab with review deck" },
                                { google: "No inline meanings for hard words", funlingo: "Automatic bracketed meanings for difficult words" },
                                { google: "Translation-only focus", funlingo: "Translation + language learning combined" }
                            ].map((row, i) => (
                                <div key={i} className="flex flex-col md:flex-row gap-4 border-b border-[var(--border)] pb-4 last:border-0">
                                    <div className="flex-1">
                                        <span className="text-[var(--text-dim)] text-xs uppercase tracking-wider block mb-1">{i === 0 ? "Google Translate" : ""}</span>
                                        <span className="text-[var(--text-dim)]">{row.google}</span>
                                    </div>
                                    <div className="flex-1">
                                        <span className="text-[#C81FD4] text-xs uppercase tracking-wider block mb-1">{i === 0 ? "Funlingo" : ""}</span>
                                        <span className="text-[var(--text)] font-medium">{row.funlingo}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Use cases */}
                    <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)] mb-6">How People Use Funlingo on the Hamster Website</h2>
                    <ul className="space-y-4 list-disc pl-5 text-[var(--text-dim)] mb-16">
                        <li><strong className="text-[var(--text)]">Non-English speakers exploring HammyHome:</strong> Understand every button, instruction, and tooltip while learning English vocabulary from a fun, interactive website.</li>
                        <li><strong className="text-[var(--text)]">Gamers reading HAMSTER Corporation news:</strong> Read Japanese game announcements with bilingual display, learning Japanese gaming vocabulary along the way.</li>
                        <li><strong className="text-[var(--text)]">Language learners browsing any foreign site:</strong> Turn daily browsing into language practice — read news, blogs, forums, and documentation in two languages simultaneously.</li>
                        <li><strong className="text-[var(--text)]">Students building vocabulary from real content:</strong> Save unfamiliar words from any website to your vocabulary deck and review them later using Funlingo's built-in review tools.</li>
                    </ul>

                    <hr className="border-[var(--border)] my-12" />

                    {/* FAQ */}
                    <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)] mb-8">Frequently Asked Questions</h2>
                    <div className="space-y-6 mb-16">
                        {[
                            { q: "How do I translate the Hamster website to my language?", a: "Install the Funlingo Chrome extension (free), visit the Hamster website, enable Page Translation, and turn on Bilingual Display. You'll see both languages on the same page instantly." },
                            { q: "Can I translate the Hamster website without losing the original text?", a: "Yes. Funlingo's Bilingual Display shows the original language and your translation together — unlike Google Translate which replaces the original text entirely." },
                            { q: "Is Funlingo free for translating websites?", a: "Yes. Funlingo offers a free tier with full website translation, bilingual display, word-level lookups, pronunciation audio, and vocabulary saving." },
                            { q: "Can I look up individual words on the Hamster website?", a: "Yes. Click any word to see its meaning, multiple translation options (1/2/3/All), pronunciation with audio playback, and example sentences — all without leaving the page." },
                            { q: "Does Funlingo work on Japanese websites like hamster.co.jp?", a: "Absolutely. Funlingo works on any website in any language. It's especially useful for Japanese sites where kanji, hiragana, and katakana can be challenging — Funlingo provides per-word pronunciation and audio." },
                            { q: "Can I save words I learn while translating the Hamster website?", a: "Yes. Funlingo's Save-to-Vocab feature lets you save any word to your personal vocabulary list with one click. Use the built-in review deck to retain what you've learned." }
                        ].map((faq, i) => (
                            <div key={i} className="border-b border-[var(--border)] pb-6 last:border-0">
                                <h4 className="font-bold text-[var(--text)] text-lg mb-2">Q: {faq.q}</h4>
                                <p className="text-[var(--text-dim)] m-0">A: {faq.a}</p>
                            </div>
                        ))}
                    </div>

                    {/* CTA */}
                    <div className="mt-20 text-center py-12 px-6 rounded-2xl bg-[rgba(200,31,212,0.05)] border border-[#C81FD4]/20">
                        <h2 className="text-3xl font-bold text-[var(--text)] mb-4">Translate the Hamster Website Now — Free</h2>
                        <p className="text-lg text-[var(--text-dim)] mb-8 max-w-xl mx-auto">
                            Bilingual display. Word-level lookups. Pronunciation audio. Vocabulary saving. Everything you need to translate and learn — in one extension.
                        </p>
                        <a
                            href="https://chromewebstore.google.com/detail/funlingo-dual-subtitles-f/gjdpaicenfffjkgofmcjikilokigkonj?authuser=3&hl=en"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="no-underline"
                        >
                            <Button className="bg-[linear-gradient(135deg,#9A1C8E_0%,#C81FD4_100%)] h-14 px-10 rounded-full hover:scale-105 transition-transform duration-300 text-lg shadow-lg shadow-purple-500/20">
                                Get Funlingo Free <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </a>
                    </div>

                </div>
            </main>

            <FooterSection />
        </div>
    );
};
