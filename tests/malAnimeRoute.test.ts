import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { GET } from "@/app/api/mal/anime/route"
import { clientGetAllAnime } from "@/mal/frontend/anime.call"

const { readAccessToken, getUserAnimeList } = vi.hoisted(() => ({
  readAccessToken: vi.fn(),
  getUserAnimeList: vi.fn(),
}))

vi.mock("@/mal/backend", () => ({
  readAccessToken,
  getUserAnimeList,
}))

function request() {
  return new NextRequest("http://localhost/api/mal/anime?page=0&limit=10")
}

describe("GET /api/mal/anime", () => {
  beforeEach(() => {
    readAccessToken.mockReset()
    getUserAnimeList.mockReset()
  })

  it("returns a non-2xx error when the MAL request fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    readAccessToken.mockResolvedValue("token")
    getUserAnimeList.mockRejectedValue(
      new Error("Failed to fetch user anime list: 500 Internal Server Error")
    )

    const res = await GET(request())

    expect(res.status).toBe(500)
    await expect(res.json()).resolves.toEqual({
      error: "Failed to fetch user anime list",
    })
  })

  it("uses the same error shape when the token is missing", async () => {
    readAccessToken.mockResolvedValue(undefined)

    const res = await GET(request())

    expect(res.status).toBe(401)
    await expect(res.json()).resolves.toEqual({ error: "Missing Token" })
  })

  it("returns the anime list on success", async () => {
    readAccessToken.mockResolvedValue("token")
    const page = {
      data: [{ node: { id: 1 } }],
      paging: { previous: "", next: "" },
    }
    getUserAnimeList.mockResolvedValue(page)

    const res = await GET(request())

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual(page)
  })
})

describe("clientGetAllAnime", () => {
  it("rejects with the fetch error instead of a TypeError when the route fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response("error", {
            status: 500,
            statusText: "Internal Server Error",
          })
      )
    )

    await expect(clientGetAllAnime()).rejects.toThrow(
      "Failed to fetch anime list: 500 Internal Server Error"
    )
  })
})
