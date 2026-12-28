"use client"

import { deleteIdToken, malLogout } from "@/mal/frontend"
import { MalUserCtx, MalUserDispatchCtx } from "@/state/malborda"
import Image from "next/image"
import { useContext } from "react"

export function NavMalProfileSection() {
  const { user, loading } = useContext(MalUserCtx)
  const dispatch = useContext(MalUserDispatchCtx)!

  if (loading || !user) return null

  return (
    <div className="nav-profile">
      <span className="nav-profile-picture" aria-hidden="true">
        {user.picture ? (
          <Image src={user.picture} alt="" width={28} height={28} />
        ) : (
          user.name[0]?.toUpperCase()
        )}
      </span>
      <span className="nav-profile-name">{user.name}</span>
      <button
        type="button"
        className="button quiet"
        onClick={() => {
          malLogout()
            .then(() => dispatch({ type: "USER_DELETE" }))
            .then(deleteIdToken)
        }}
      >
        Log out
      </button>
    </div>
  )
}
