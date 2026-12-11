import { apiClient, invalidResponse, isRecord, type ApiResult } from "./client"
import { apiPaths } from "./endpoints"
import type { User } from "./types"

export type ProfileUpdateInput = Partial<
  Pick<User, "name" | "phone" | "area" | "bio" | "image">
>

function readProfile(payload: unknown): User | null {
  if (!isRecord(payload) || !isRecord(payload.user)) return null

  const user = payload.user

  if (typeof user.id !== "string" || typeof user.email !== "string") {
    return null
  }

  return user as unknown as User
}

async function readProfileResult(
  result: ApiResult<unknown>
): Promise<ApiResult<User>> {
  if (!result.ok) return result

  const user = readProfile(result.data)

  if (!user) {
    return invalidResponse("The profile response did not match the expected format.")
  }

  return { ok: true, data: user }
}

export async function fetchProfile(): Promise<ApiResult<User>> {
  return readProfileResult(await apiClient.get<unknown>(apiPaths.profile))
}

export async function updateProfile(
  input: ProfileUpdateInput
): Promise<ApiResult<User>> {
  return readProfileResult(await apiClient.patch<unknown>(apiPaths.profile, input))
}
