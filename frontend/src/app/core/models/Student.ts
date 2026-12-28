/** What we send to create or update (mirrors StudentRequestDTO). */
export interface StudentRequest {
  firstName: string,
  lastName: string,
  email: string
}

/** What the server returns (mirrors StudentResponseDTO). Dates travel as text in JSON. */
export interface Student extends StudentRequest {
  id: number,
  createdAt: string,
  updatedAt: string
}
