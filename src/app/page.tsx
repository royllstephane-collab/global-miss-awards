"use client";

import { useEffect, useState } from "react";

const candidates = [
  {
    number: "01",
    name: "EKAMBI DJABEA OSCARINE ALYSSON",
    image: "/candidates/candidate-1.jpeg",
    subtitle: "Proud of her Bassa and Ewondo heritage",
    university: "Zhejiang A&F University",
    description: `I am EKAMBI DJABEA OSCARINE ALYSSON, a student at Zhejiang A&F University, currently living in Lin'an, China.

I am a young woman who is proud of her roots, Bassa and Ewondo, and deeply attached to the richness of our African cultures.

Today, I stand before you with pride, ambition, and determination. Through this journey, I wish to proudly represent my heritage, promote our culture, and demonstrate that African beauty goes beyond physical appearance. It is also reflected in our values, identity, history, and character.

I am not simply asking you for a vote. I am asking you to believe in me, support me, and become part of this wonderful journey.

Every vote counts, every share makes a difference, and every expression of support brings me closer to my dream.

Together, let us make our colors shine!

I am counting on you. Vote for EKAMBI DJABEA OSCARINE ALYSSON!

One girl, two heritages, one source of pride: Africa!`,
  },
  {
    number: "02",
    name: "KUETCHE MEKUE GRACE MANUELLA",
    image: "/candidates/candidate-2.jpeg",
    subtitle: "Proud daughter of Cameroon's Western Region",
    university: "Zhejiang University of Media and Communications",
    description: `My name is KUETCHE MEKUE GRACE MANUELLA. I am 20 years old, originally from the Western Region of Cameroon, and I am a Chinese language student at Zhejiang University of Media and Communications.

Since arriving in China nine months ago, I have realized how deeply this country is built upon its cultural foundations. This cultural environment inspires me to promote and showcase our own Cameroonian culture.

This is why I am running this year: to become an ambassador of Cameroonian culture and proudly represent our beloved HKA community as its Miss.

However, being Miss is about much more than beauty. It is about character, confidence, cultural pride, and modern representation.

If elected, I promise to represent our community with elegance, grace, authenticity, objectivity, and love.

Rest assured that I will proudly carry Cameroonian culture and elegance wherever I go, while helping our community reach even greater heights here in China.`,
  },
];

export default function Home() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [voterReady, setVoterReady] = useState(false);
  const [initializationError, setInitializationError] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [voteMessage, setVoteMessage] = useState("");
  const [voteCounts, setVoteCounts] = useState({ 1: 0, 2: 0 });

  useEffect(() => {
  fetch("/api/vote", {
    method: "GET",
    cache: "no-store",
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error("Unable to initialize voting.");
      }

      const data = await response.json();

      setVoteCounts({
        1: data.votes?.[1] ?? 0,
        2: data.votes?.[2] ?? 0,
      });

      setVoterReady(true);
    })
    .catch(() => {
      setInitializationError(true);
    });
}, []);

  const toggleDescription = (number: string) => {
    setExpanded((previous) => ({
      ...previous,
      [number]: !previous[number],
    }));
  };

  const selectedCandidateDetails = candidates.find(
    (candidate) => candidate.number === selectedCandidate
  );

  const confirmVote = async () => {
  if (!selectedCandidate || submitting || hasVoted || !voterReady) {
    return;
  }

  setSubmitting(true);
  setVoteMessage("");

  try {
    const response = await fetch("/api/vote", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        candidateId: Number(selectedCandidate),
      }),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      setHasVoted(true);
      setShowConfirmation(false);
      setVoteMessage(
        "Your vote has been recorded successfully. Thank you for participating!"
      );

      // Refresh vote counts from Supabase
      try {
        const countsResponse = await fetch("/api/vote", {
          method: "GET",
          cache: "no-store",
        });

        if (countsResponse.ok) {
          const countsData = await countsResponse.json();

          setVoteCounts({
            1: countsData.votes?.[1] ?? 0,
            2: countsData.votes?.[2] ?? 0,
          });
        }
      } catch (error) {
        console.error("Vote count refresh error:", error);
      }

    } else if (response.status === 409) {
      setHasVoted(true);
      setShowConfirmation(false);
      setVoteMessage(
        "You have already voted. Thank you for participating!"
      );

      // Refresh counts even if this browser has already voted
      const countsResponse = await fetch("/api/vote", {
        method: "GET",
        cache: "no-store",
      });

      if (countsResponse.ok) {
        const countsData = await countsResponse.json();

        setVoteCounts({
          1: countsData.votes?.[1] ?? 0,
          2: countsData.votes?.[2] ?? 0,
        });
      }

    } else {
      setVoteMessage(
        data.error || "Unable to record your vote. Please try again."
      );
    }

  } catch (error) {
    console.error("Vote submission error:", error);
    setVoteMessage("A connection error occurred. Please try again.");

  } finally {
    setSubmitting(false);
  }
};
  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#c9a45c]/30 px-6 py-6">
        <nav className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <p className="text-xl font-bold tracking-[0.25em] text-[#d8b56d]">
              MISS HKA
            </p>
            <p className="text-[10px] tracking-[0.3em] text-gray-400">
              HANGZHOU EDITION
            </p>
          </div>

          <a
            href="#candidates"
            className="border border-[#c9a45c] px-5 py-2 text-xs tracking-widest text-[#d8b56d] transition hover:bg-[#c9a45c] hover:text-black"
          >
            MEET THE FINALISTS
          </a>
        </nav>
      </header>

      <section className="relative overflow-hidden px-6 py-24 text-center md:py-32">
        <div className="absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-[#c9a45c]/10 blur-3xl" />

        <p className="relative mb-6 text-xs tracking-[0.5em] text-[#d8b56d]">
          BEAUTY · CULTURE · EXCELLENCE
        </p>

        <h1 className="relative text-5xl font-light tracking-widest md:text-7xl">
          MISS <span className="font-bold text-[#d8b56d]">HKA</span>
        </h1>

        <p className="relative mt-5 text-sm tracking-[0.35em] text-gray-300 md:text-base">
          HANGZHOU EDITION
        </p>

        <div className="mx-auto mt-8 h-px w-24 bg-[#c9a45c]" />

        <p className="relative mx-auto mt-8 max-w-2xl text-sm leading-7 text-gray-400 md:text-base">
          Celebrating the beauty, confidence and cultural heritage of
          Cameroonian women in China.
        </p>

        <a
          href="#candidates"
          className="relative mt-10 inline-block bg-[#c9a45c] px-9 py-4 text-xs font-bold tracking-[0.2em] text-black transition hover:bg-[#e2c88f]"
        >
          DISCOVER THE FINALISTS
        </a>
      </section>

      <section id="candidates" className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="mb-3 text-xs tracking-[0.4em] text-[#d8b56d]">
              THE OFFICIAL CONTESTANTS
            </p>

            <h2 className="text-3xl font-light tracking-widest md:text-4xl">
              MEET THE FINALISTS
            </h2>

            <p className="mt-4 text-sm text-gray-400">
              Two candidates. One crown. One community.
            </p>
          </div>

          {initializationError && (
            <p className="mb-8 text-center text-sm text-red-400">
              Unable to initialize voting. Please refresh the page.
            </p>
          )}

          {!voterReady && !initializationError && (
            <p className="mb-8 text-center text-sm text-gray-400">
              Preparing the voting system...
            </p>
          )}

          <div className="grid gap-10 md:grid-cols-2">
            {candidates.map((candidate) => (
              <article
                key={candidate.number}
                className={`overflow-hidden border bg-[#111111] transition ${
                  selectedCandidate === candidate.number
                    ? "border-[#d8b56d]"
                    : "border-[#c9a45c]/30"
                }`}
              >
                <div className="relative">
                  <img
                    src={candidate.image}
                    alt={candidate.name}
                    className="h-[520px] w-full object-cover object-top"
                  />

                  <div className="absolute left-5 top-5 border border-[#d8b56d] bg-black/80 px-4 py-2 text-sm tracking-widest text-[#d8b56d]">
                    CANDIDATE {candidate.number}
                  </div>

                  {selectedCandidate === candidate.number && (
                    <div className="absolute right-5 top-5 bg-[#d8b56d] px-4 py-2 text-xs font-bold tracking-widest text-black">
                      SELECTED
                    </div>
                  )}
                </div>

                <div className="p-7">
                  <p className="mb-3 text-xs tracking-widest text-[#d8b56d]">
                    CAMEROON 🇨🇲
                  </p>

                  <h3 className="text-xl font-semibold leading-relaxed tracking-wide">
                    {candidate.name}
                  </h3>

                  <p className="mt-2 text-sm italic text-gray-400">
                    {candidate.subtitle}
                  </p>

                  <p className="mt-4 text-xs text-[#d8b56d]">
                    {candidate.university}
                  </p>

                  <div className="my-6 h-px bg-[#c9a45c]/30" />

                  <div className="whitespace-pre-line text-sm leading-7 text-gray-300">
                    {expanded[candidate.number]
                      ? candidate.description
                      : candidate.description.slice(0, 220) + "..."}
                  </div>

                  <button
                    onClick={() => toggleDescription(candidate.number)}
                    className="mt-4 text-xs font-bold tracking-widest text-[#d8b56d] underline underline-offset-4 transition hover:text-[#e2c88f]"
                  >
                    {expanded[candidate.number] ? "READ LESS" : "READ MORE"}
                  </button>

                  <button
                    onClick={() => {
                      setSelectedCandidate(candidate.number);
                      setVoteMessage("");
                    }}
                    disabled={!voterReady || hasVoted || submitting}
                    className="mt-8 w-full border border-[#c9a45c] py-4 text-xs font-bold tracking-[0.25em] text-[#d8b56d] transition hover:bg-[#c9a45c] hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {selectedCandidate === candidate.number
                      ? "SELECTED"
                      : "SELECT THIS CANDIDATE"}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {selectedCandidate && !hasVoted && (
            <div className="mx-auto mt-12 max-w-2xl border border-[#c9a45c]/50 bg-[#111111] p-8 text-center">
              <p className="text-xs tracking-[0.35em] text-[#d8b56d]">
                YOUR SELECTION
              </p>

              <h3 className="mt-4 text-xl font-semibold tracking-wide">
                {selectedCandidateDetails?.name}
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                You can still change your selection before confirming your vote.
              </p>

              <button
                onClick={() => setShowConfirmation(true)}
                className="mt-7 w-full bg-[#c9a45c] px-8 py-4 text-xs font-bold tracking-[0.25em] text-black transition hover:bg-[#e2c88f]"
              >
                CONTINUE TO CONFIRMATION
              </button>
            </div>
          )}
          {/* LIVE VOTE RESULTS */}
          <div className="mx-auto mt-16 max-w-3xl border border-[#c9a45c]/40 bg-[#111111] p-8">
            <div className="text-center">
              <p className="text-xs tracking-[0.4em] text-[#d8b56d]">
                LIVE VOTE RESULTS
              </p>

              <h3 className="mt-3 text-2xl font-light tracking-widest">
                VOTE COUNT
              </h3>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {candidates.map((candidate) => (
                <div
                  key={candidate.number}
                  className="border border-[#c9a45c]/20 p-5 text-center"
                >
                  <p className="text-xs tracking-widest text-gray-400">
                    CANDIDATE {candidate.number}
                  </p>

                  <p className="mt-2 text-sm font-semibold">
                    {candidate.name}
                  </p>

                  <p className="mt-4 text-3xl font-bold text-[#d8b56d]">
                    {voteCounts[candidate.number === "01" ? 1 : 2]}
                  </p>

                  <p className="mt-1 text-xs tracking-widest text-gray-500">
                    VOTES
                  </p>
                </div>
              ))}
            </div>
          </div>

          {voteMessage && (
            <div className="mx-auto mt-10 max-w-2xl border border-[#c9a45c]/40 bg-[#111111] p-6 text-center">
              <p className="text-sm leading-7 text-[#d8b56d]">
                {voteMessage}
              </p>
            </div>
          )}
        </div>
      </section>

      {showConfirmation && selectedCandidateDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 px-5">
          <div className="w-full max-w-lg border border-[#c9a45c] bg-[#111111] p-8 text-center">
            <p className="text-xs tracking-[0.4em] text-[#d8b56d]">
              FINAL VOTE CONFIRMATION
            </p>

            <h2 className="mt-6 text-2xl font-light tracking-widest">
              ARE YOU SURE?
            </h2>

            <p className="mt-5 text-sm leading-7 text-gray-300">
              You are about to vote for:
            </p>

            <p className="mt-4 text-lg font-semibold leading-relaxed text-[#d8b56d]">
              {selectedCandidateDetails.name}
            </p>

            <p className="mt-6 text-sm leading-7 text-gray-400">
              Once you confirm, your vote will be final. You will not be able
              to change your candidate or vote again.
            </p>

            <button
              onClick={confirmVote}
              disabled={submitting}
              className="mt-8 w-full bg-[#c9a45c] px-6 py-4 text-xs font-bold tracking-[0.2em] text-black transition hover:bg-[#e2c88f] disabled:cursor-wait disabled:opacity-50"
            >
              {submitting ? "RECORDING YOUR VOTE..." : "CONFIRM MY VOTE"}
            </button>

            <button
              onClick={() => setShowConfirmation(false)}
              disabled={submitting}
              className="mt-5 w-full border border-gray-600 px-6 py-4 text-xs font-bold tracking-[0.2em] text-gray-300 transition hover:border-[#c9a45c] hover:text-[#d8b56d] disabled:opacity-50"
            >
              GO BACK
            </button>
          </div>
        </div>
      )}

      <footer className="border-t border-[#c9a45c]/30 px-6 py-10 text-center">
        <p className="text-lg font-semibold tracking-[0.3em] text-[#d8b56d]">
          MISS HKA
        </p>

        <p className="mt-3 text-xs tracking-widest text-gray-500">
          HANGZHOU EDITION · CELEBRATING CAMEROONIAN CULTURE
        </p>

        <p className="mt-5 text-xs text-gray-600">
          ©️ 2026 MISS HKA. All rights reserved.
        </p>
      </footer>
    </main>
  );
}