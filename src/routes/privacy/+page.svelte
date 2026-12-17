<script lang="ts">
	import EditorialPage from '#lib/components/layout/EditorialPage.svelte';
</script>

<EditorialPage title="Privacy" label="DEVELOPMENT PREVIEW / PRIVACY">
	<p>
		These previews are for development. Check <a href="/status">service status</a> to see which database
		is active. The public privacy policy still needs review. Use a unique password.
	</p>
	<h2>Account data</h2>
	<p>
		The selected database stores your email, username, display name, profile ID, optional biography,
		password hash for password accounts, sessions, verification records and request counters. A
		session cookie keeps you signed in.
	</p>
	<h2>Cloud development</h2>
	<p>
		Cloudflare D1 stores account records and your private library, including notes, ratings,
		progress and groups. Archiving keeps the record. When you sign in with GitHub, Better Auth uses
		your GitHub ID, profile and email and encrypts the stored OAuth token. When email is enabled,
		Resend receives the configured recipient address and the message containing your code. The
		private file bucket is checked without uploading files.
	</p>
	<h2>Offline tests</h2>
	<p>
		The local emulator stores fictional accounts and encrypted test messages on this computer. The
		local inbox tool creates a text file with recent test codes. Anyone with access to that file
		could use a valid code. Delete the file after testing. Test records can remain on the computer
		after logout.
	</p>
	<h2>What others can see</h2>
	<p>
		Your profile is available only through your verified session. The preview has no public profile
		directory, third-party analytics or connected media accounts.
	</p>
	<p>See the <a href="/terms">preview terms</a> for the scope of this build.</p>
</EditorialPage>
