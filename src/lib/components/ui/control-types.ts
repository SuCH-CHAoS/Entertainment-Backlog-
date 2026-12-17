export type ActionVariant = 'primary' | 'secondary';

export interface FieldDescription {
	id: string;
	label: string;
	hint?: string;
	error?: string;
}

export function describedBy(...ids: Array<string | null | undefined | false>): string | undefined {
	const tokens = ids.flatMap((id) => (id ? id.trim().split(/\s+/) : []));
	return [...new Set(tokens)].filter(Boolean).join(' ') || undefined;
}
