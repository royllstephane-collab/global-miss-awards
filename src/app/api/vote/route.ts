import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const COOKIE_NAME = "miss_hka_voter";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Create the voter's cookie on their first visit.
export async function GET(request: NextRequest) {
  try {
    console.log("ENV CHECK:", {
  hasUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
  hasServiceKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
});
    const [candidate1, candidate2] = await Promise.all([
      supabaseAdmin
        .from("votes")
        .select("*", { count: "exact", head: true })
        .eq("candidate_id", 1),

      supabaseAdmin
        .from("votes")
        .select("*", { count: "exact", head: true })
        .eq("candidate_id", 2),
    ]);

    if (candidate1.error || candidate2.error) {
      console.error("SUPABASE DIAGNOSTIC:", {
        candidate1: candidate1.error
          ? {
              message: candidate1.error.message,
              code: candidate1.error.code,
              details: candidate1.error.details,
              hint: candidate1.error.hint,
              status: candidate1.status,
              statusText: candidate1.statusText,
            }
          : null,
        candidate2: candidate2.error
          ? {
              message: candidate2.error.message,
              code: candidate2.error.code,
              details: candidate2.error.details,
              hint: candidate2.error.hint,
              status: candidate2.status,
              statusText: candidate2.statusText,
            }
          : null,
      });

      throw new Error("Unable to retrieve vote counts.");
    }

    const existingToken = request.cookies.get(COOKIE_NAME)?.value;
    const validToken =
      existingToken && /^[a-f0-9]{64}$/.test(existingToken);

    const response = NextResponse.json({
      ready: true,
      votes: {
        1: candidate1.count ?? 0,
        2: candidate2.count ?? 0,
      },
    });

    if (!validToken) {
      const token = randomBytes(32).toString("hex");
      response.cookies.set(COOKIE_NAME, token, COOKIE_OPTIONS);
    }

    return response;
  } catch (error) {
    console.error("Vote initialization error:", error);

    return NextResponse.json(
      { error: "Unable to initialize voting." },
      { status: 500 }
    );
  }
}

// Record the final vote.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const candidateId = Number(body.candidateId);

    if (![1, 2].includes(candidateId)) {
      return NextResponse.json(
        { error: "Invalid candidate." },
        { status: 400 }
      );
    }

    const token = request.cookies.get(COOKIE_NAME)?.value;

    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json(
        { error: "Please refresh the page and try again." },
        { status: 428 }
      );
    }

    const voterTokenHash = hashToken(token);

    const { error } = await supabaseAdmin
      .from("votes")
      .insert({
        voter_token_hash: voterTokenHash,
        candidate_id: candidateId,
      });

    if (error?.code === "23505") {
      return NextResponse.json(
        { error: "You have already voted. Thank you!" },
        { status: 409 }
      );
    }

    if (error) {
      console.error("Vote database error:", error.message);

      return NextResponse.json(
        { error: "Unable to record your vote." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your vote has been recorded successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}