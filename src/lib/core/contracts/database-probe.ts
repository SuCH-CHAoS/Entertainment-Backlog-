/** A bounded availability read; it must not return any private database contents. */
export interface DatabaseProbe {
	check(): Promise<boolean>;
}
