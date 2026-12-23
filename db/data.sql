-- =====================================================================
-- data.sql — Aetheria demo data (my own writing, demo accounts)
-- Run AFTER init.sql, and after creating these two accounts in
-- Supabase → Authentication → Users (with "Auto Confirm User"):
--   writer@aetheria.test  → Luna Vale  (writer)
--   reader@aetheria.test  → Noah Brooks (reader)
-- Re-runnable: it first deletes the demo content of these two accounts.
-- Covers and avatars are links to images already uploaded to Supabase Storage.
-- =====================================================================

begin;

do $$
declare
  luna uuid := (select id from auth.users where email = 'writer@aetheria.test');
  noah uuid := (select id from auth.users where email = 'reader@aetheria.test');
  luna_author bigint;
  article_1 bigint;
  article_7 bigint;
  article_8 bigint;
  article_9 bigint;
  coll bigint;
begin
  if luna is null or noah is null then
    raise exception 'Create writer@aetheria.test and reader@aetheria.test in Authentication first.';
  end if;

  -- 1. Clean the old content of the two demo accounts
  delete from public.collections where user_id in (luna, noah);
  delete from public.comments    where user_id in (luna, noah);
  delete from public.reactions   where user_id in (luna, noah);
  delete from public.articles
    where author_id in (select author_id from public.authors where user_id in (luna, noah));
  delete from public.authors where user_id = noah;

  -- 2. Profiles

  update public.users set first_name = $q$Luna$q$, last_name = $q$Vale$q$, username = $q$lunavale$q$,
    user_role = $q$author$q$, avatar_url = $q$https://uyjbmwnblevtwqfhdzbk.supabase.co/storage/v1/object/public/avatars/5aa675f1-d179-4dc6-8de7-86e0e3b81b0f/1797971710316.jpg$q$
  where user_id = luna;
  update public.users set first_name = $q$Noah$q$, last_name = $q$Brooks$q$, username = $q$noahreads$q$,
    user_role = $q$member$q$, avatar_url = $q$https://uyjbmwnblevtwqfhdzbk.supabase.co/storage/v1/object/public/avatars/32239a74-a7be-4376-9d7d-a6845675055b/1798001947569.jpg$q$
  where user_id = noah;

  insert into public.authors (user_id) values (luna) on conflict (user_id) do nothing;
  select author_id into luna_author from public.authors where user_id = luna;

  -- 3. Articles and their parts

  -- The Runaway (published, public)
  insert into public.articles (author_id, title, description, status, visibility, tags, cover_url)
  values (luna_author, $q$The Runaway$q$, $q$A young child runs away at night, chased by a few men. 
Who are they? 
Why are they chasing him?..$q$, $q$published$q$, $q$public$q$, array[$q$fiction$q$, $q$mystery$q$]::text[], $q$https://uyjbmwnblevtwqfhdzbk.supabase.co/storage/v1/object/public/covers/5aa675f1-d179-4dc6-8de7-86e0e3b81b0f/1797984850155.jpg$q$)
  returning article_id into article_1;
  insert into public.chapters (article_id, number, chapter_title, content)
  values (article_1, 1, $q$Opening$q$, jsonb_build_object('html', $q$<p>The shovel hit the ground, occasionally hitting on rocks. With his bare hands, he removed any rocks that stopped him from digging further.&nbsp;</p><p>In the dark forest, only the wind accompanied him, and its loud cries. Before he knew it, he couldn’t differentiate between the tears running down his eyes and the sweat that mixed among themselves. The cold air blew on his face, on his dark hair, and his thin brown shirt didn't shield him from the cold. He didn’t shiver—he was a man—a haunter.&nbsp;</p><p>He knew his way around the forest—it was his territory—his refuge—his den—his home. Unlike <i>that place</i>.&nbsp;</p><p>Once he found the hole deep enough, he looked at the body wrapped inside a cotton blanket he stole. He knelt to the ground, embraced the body one last time. The body had already turned cold, not returning him any heat. Not any ounce of life left in it. He clenched his jaw, recalling every moment he’d spent with this person. But he didn’t have any time to waste. One last time, he removed the blanket, looking at her. As soon as he heard footsteps from far, he once again wrapped the body with the cloth. He would have preferred something warmer, but he couldn’t afford such luxury.&nbsp;</p><p>Inhaling deeply, he gently placed the body inside the hole. Then, he replaced the rocks around the body, as if shielding it from something—someone. Soon, the body was covered with rocks and soil.&nbsp;</p><p>Nothing was visible. &nbsp;</p><p>Then, he carefully evened the ground, making sure no one would doubt what happened here. While he did so, he wanted to scream his lungs out, the nausea wouldn’t leave—he wanted to throw up, and his heartbeat kept increasing as the seconds passed. But he didn’t have the time to think—to feel. He had to hurry.&nbsp;</p><p>Quickly, he began erasing his traces. Everything—anything related to him—his presence and hers.&nbsp;</p><p>He was being chased by <i>fiare</i>.</p><p><i>Fiare</i> that were after his life.</p><p>Once he was certain his traces were erased, he ran to the port, hoping to find a boat—a ship he could sneak into and hide. And it seemed tonight, even the gods were by his side. A large ship was being loaded to be sent to the other side of the country. He grasped the chance, and entered. He found a small corner, dark, where no one would go. He sat there, curling into a small ball, shivering while the freezing wind brushed against his skin.&nbsp;</p><p>“Found him!”&nbsp;</p>$q$));

  -- Ghost (published, public)
  insert into public.articles (author_id, title, description, status, visibility, tags, cover_url)
  values (luna_author, $q$Ghost$q$, null, $q$published$q$, $q$public$q$, array[$q$poetry$q$]::text[], $q$https://uyjbmwnblevtwqfhdzbk.supabase.co/storage/v1/object/public/covers/5aa675f1-d179-4dc6-8de7-86e0e3b81b0f/1798001230873.jpg$q$)
  returning article_id into article_7;
  insert into public.chapters (article_id, number, chapter_title, content)
  values (article_7, 1, $q$Part 1$q$, jsonb_build_object('html', $q$<blockquote><p style="text-align:center;">You appeared,</p><p style="text-align:center;">Only to leave,</p><p style="text-align:center;">Yet your silhouette haunts my mind.&nbsp;</p><p style="text-align:center;">Our incomplete story&nbsp;</p><p style="text-align:center;">Constantly reminding me of the gnawing pain of loss.</p><p style="text-align:center;">Our incomplete promises,</p><p style="text-align:center;">The forever,</p><p style="text-align:center;">The happily ever after,</p><p style="text-align:center;">Nonexistent to us.&nbsp;&nbsp;</p><p style="text-align:center;">&nbsp;</p><p style="text-align:center;">In my dreams,&nbsp;</p><p style="text-align:center;">You're an unstoppable presence.</p><p style="text-align:center;">In my nightmares,</p><p style="text-align:center;">You're an undeniable absence.&nbsp;</p><p style="text-align:center;">&nbsp;</p><p style="text-align:center;">You’re no longer here,</p><p style="text-align:center;">Nowhere to be seen,</p><p style="text-align:center;">Nowhere in our home,&nbsp;</p><p style="text-align:center;">Still haunting like a ghost unseen.</p></blockquote>$q$));
  insert into public.chapters (article_id, number, chapter_title, content)
  values (article_7, 2, $q$Part 2$q$, jsonb_build_object('html', $q$<blockquote><p style="text-align:center;">All your secrets,</p><p style="text-align:center;">Buried along with you,</p><p style="text-align:center;">All your poems,&nbsp;</p><p style="text-align:center;">Hidden in countless drawers.</p><p style="text-align:center;">The flowers you carefully planted&nbsp;</p><p style="text-align:center;">In our garden,</p><p style="text-align:center;">The flowers you carefully placed</p><p style="text-align:center;">In the vases of our bedroom’s hallway.&nbsp;</p><p style="text-align:center;">I’ve cried your name,</p><p style="text-align:center;">Spent countless sleepless nights,</p><p style="text-align:center;">But you refused to show,</p><p style="text-align:center;">Shattering my remaining hopes.&nbsp;</p></blockquote>$q$));

  -- N/A (published, public)
  insert into public.articles (author_id, title, description, status, visibility, tags, cover_url)
  values (luna_author, $q$N/A$q$, null, $q$published$q$, $q$public$q$, array[$q$novel$q$, $q$monologue$q$]::text[], null)
  returning article_id into article_8;
  insert into public.chapters (article_id, number, chapter_title, content)
  values (article_8, 1, $q$Monologue$q$, jsonb_build_object('html', $q$<blockquote><p>It's raining outside as I await his return. Not because we failed to make love, as he says, but simply because I long for his embrace—his warmth—in this cold weather.</p><p>Spring has begun, marking the end of winter. Snow never bothered me as much as rain. Was it because I had once lost everything on a rainy night? My dread of this weather never seems to fade.</p><p>God, if you are listening to me, if you do exist, forgive my sins. I shall repent for the rest of my existence. For all the times I have cursed you, over and over, denying your very existence, I beg your forgiveness.</p><p>But please, I beg of you, don't take him away from me.</p><p>Don't take away the happiness I have forgotten.</p><p>Don't steal my life once again... I doubt I will be able to live through it if the same thing occurs a second time.</p><p>It isn't too much to ask, right?..</p></blockquote><p>- Raniel</p>$q$));

  -- Mystery (draft, private)
  insert into public.articles (author_id, title, description, status, visibility, tags, cover_url)
  values (luna_author, $q$Mystery$q$, null, $q$draft$q$, $q$private$q$, array[$q$criminal$q$, $q$novel$q$, $q$mystery$q$]::text[], null)
  returning article_id into article_9;
  insert into public.chapters (article_id, number, chapter_title, content)
  values (article_9, 1, $q$Chapter 1$q$, jsonb_build_object('html', $q$<p>I never thought the first case I would investigate after transferring to the city would be a murder. In my entire career (of merely three years), I have never encountered a homicide. I mean, no normal human would, right? Even in my field of work, it was a rare occurrence. Or maybe it was because I lived in a small town where everyone knew each other. No one would have dared to kill someone—it would have been far too easy to find the culprit, given that in small towns, everyone knew each other’s weaknesses and conflicts.</p><p>“S-Sir? What should we do?” one of my subordinates asked, holding a paper and pen with trembling fingers.</p><p><i>He must be new… just like me. But trust me, as someone who hates violence, I am not accustomed to seeing a dead body in a pool of blood either.</i></p><p>Letting out a sharp sigh, I looked around, examining the surroundings, hoping to find a clue. Anything that the culprit might have left behind. A small mistake, perhaps.</p><p>However, there was none.</p><p>The house was neat—too neat. No sign of struggle. No broken vases. No tousled carpet as if a fight had taken place. No shattered mirrors or bullet holes in the walls.&nbsp;</p><p>Yet the stab marks on the body screamed that there had been an intruder in the house. The clothes of the corpse were torn apart. The knife must have been held in the right hand.</p><p>The angle was slightly downward…</p><p>No.</p><p>Upward.&nbsp;</p><p>I froze.</p><p><i>Why did I think that?</i>&nbsp;</p><p>Chills ran down my spine. How could someone commit a crime this perfectly—leaving no trace or evidence behind… unless I have gone blind and am missing a critical piece of the puzzle.&nbsp;</p>$q$));

  -- 4. Comments and reactions
  insert into public.comments (article_id, user_id, content) values (article_1, noah, $q$I'm curious to know who those people were 😶$q$);
  insert into public.reactions (article_id, user_id, reaction_type) values (article_1, noah, $q$sad$q$);
  insert into public.reactions (article_id, user_id, reaction_type) values (article_7, noah, $q$hurt$q$);

  -- 5. Collections
  insert into public.collections (user_id, name, description, visibility)
  values (luna, $q$Fav$q$, null, $q$public$q$)
  returning collection_id into coll;
  insert into public.collection_articles (collection_id, article_id, position) values (coll, article_1, 1);
  insert into public.collections (user_id, name, description, visibility)
  values (noah, $q$Fav$q$, null, $q$public$q$)
  returning collection_id into coll;
  insert into public.collection_articles (collection_id, article_id, position) values (coll, article_1, 0);
  insert into public.collections (user_id, name, description, visibility)
  values (noah, $q$Novels to read$q$, null, $q$private$q$)
  returning collection_id into coll;
  insert into public.collection_articles (collection_id, article_id, position) values (coll, article_8, 0);
  insert into public.collections (user_id, name, description, visibility)
  values (noah, $q$Poetry$q$, null, $q$public$q$)
  returning collection_id into coll;
  insert into public.collection_articles (collection_id, article_id, position) values (coll, article_7, 0);
  insert into public.collections (user_id, name, description, visibility)
  values (noah, $q$Mystery Lovers$q$, null, $q$unlisted$q$)
  returning collection_id into coll;
  insert into public.collection_articles (collection_id, article_id, position) values (coll, article_1, 0);
end $$;

commit;