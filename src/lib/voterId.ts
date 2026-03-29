"use client";

export function getVoterId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("temple_voter_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("temple_voter_id", id);
  }
  return id;
}
