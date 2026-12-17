<script lang="ts">
	import EditorialPage from '#lib/components/layout/EditorialPage.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<EditorialPage title="Service status" label="LIVE CHECK / THIS INSTANCE">
	<p>
		Checked on <time datetime={data.checked}>{new Date(data.checked).toUTCString()}</time>.
		<a href="/status">Check again</a>
	</p>
	<dl>
		<div>
			<dt>Web application</dt>
			<dd>Page served</dd>
		</div>
		<div>
			<dt>Database · {data.cloud ? 'Cloudflare D1' : 'Local emulator'}</dt>
			<dd>{data.database === 'ok' ? 'Read succeeded' : 'Unavailable'}</dd>
		</div>
		<div>
			<dt>Better Auth</dt>
			<dd>
				{data.auth === 'ok'
					? 'Account lookup succeeded'
					: data.auth === 'unavailable'
						? 'Unavailable'
						: 'Not configured'}
			</dd>
		</div>
		<div>
			<dt>File storage</dt>
			<dd>
				{data.storage === 'ok'
					? 'R2 responded'
					: data.storage === 'unavailable'
						? 'Unavailable'
						: 'Not connected'}
			</dd>
		</div>
		{#if data.cloud}
			<div>
				<dt>GitHub sign-in</dt>
				<dd>{data.github ? 'Configured · sign-in not tested here' : 'Not configured'}</dd>
			</div>
		{/if}
		<div>
			<dt>Account email</dt>
			<dd>
				{data.accounts ? (data.cloud ? 'Resend configured' : 'Local test inbox') : 'Not configured'}
			</dd>
		</div>
		{#each ['Metadata providers', 'Background jobs'] as service (service)}
			<div>
				<dt>{service}</dt>
				<dd>Not connected</dd>
			</div>
		{/each}
	</dl>
	<p>
		These checks test read access. They do not sign in or change account records.
		{#if data.storage !== 'unconfigured'}The storage check reads metadata only.{/if}
		No email is sent during this check.
	</p>
</EditorialPage>

<style>
	dl {
		margin-block: 2rem;
	}
	div {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		flex-wrap: wrap;
		padding-block: 0.85rem;
		border-top: 1px solid var(--rule);
	}
	dt {
		font-weight: bold;
	}
	dd {
		margin: 0;
	}
</style>
