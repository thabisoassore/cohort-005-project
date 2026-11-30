import { useEffect, useState } from "react";
import {
  useFetcher,
  useLocation,
  type FetcherWithComponents,
} from "react-router";
import { Link2, Loader2, MessageSquarePlus, Send } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { FEEDBACK_LIMITS } from "~/modules/feedback";

type FeedbackFetcher = FetcherWithComponents<{ issueUrl: string }>;

/**
 * Dev only. Files what you type as a GitHub issue on your own repo (origin)
 * through `/api/feedback`, which runs `gh issue create` as you.
 */
export function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const fetcher = useFetcher<{ issueUrl: string }>();
  const filing = fetcher.state !== "idle";
  const issueUrl = filing ? null : fetcher.data?.issueUrl;

  // Close once the issue is filed; a failed filing leaves the form open.
  useEffect(() => {
    if (issueUrl) setOpen(false);
  }, [issueUrl]);

  return (
    <div className="mt-3 border-t border-dashed pt-3">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            className="w-full justify-between"
          >
            Send feedback
            <MessageSquarePlus className="size-3" />
          </Button>
        </DialogTrigger>
        <DialogContent className="gap-6 sm:max-w-md">
          <DialogHeader className="flex-row items-center gap-3 pr-6 text-left">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <MessageSquarePlus className="size-5" />
            </span>
            <div className="space-y-1">
              <DialogTitle>Send feedback</DialogTitle>
              <DialogDescription>
                Files a GitHub issue on your repo, as you.
              </DialogDescription>
            </div>
          </DialogHeader>
          <FeedbackForm fetcher={fetcher} filing={filing} />
        </DialogContent>
      </Dialog>

      {issueUrl && (
        <a
          href={issueUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1.5 block truncate text-xs underline"
        >
          Issue filed: {issueUrl}
        </a>
      )}
    </div>
  );
}

function FeedbackForm({
  fetcher,
  filing,
}: {
  fetcher: FeedbackFetcher;
  filing: boolean;
}) {
  const location = useLocation();
  const page = location.pathname + location.search;
  const [title, setTitle] = useState("");

  return (
    <fetcher.Form method="post" action="/api/feedback" className="space-y-5">
      <input type="hidden" name="page" value={page} />

      <SentFrom page={page} />

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="feedback-title">Title</Label>
          <span className="text-xs tabular-nums text-muted-foreground">
            {title.length}/{FEEDBACK_LIMITS.title}
          </span>
        </div>
        <Input
          id="feedback-title"
          name="title"
          placeholder="Sum it up in a few words"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={FEEDBACK_LIMITS.title}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="feedback-description">What happened?</Label>
        {/* Capped so a long description scrolls instead of growing the dialog. */}
        <Textarea
          id="feedback-description"
          name="description"
          placeholder="What did you do, what did you expect, and what happened instead?"
          maxLength={FEEDBACK_LIMITS.description}
          required
          className="min-h-32 max-h-[40vh] resize-none overflow-y-auto"
        />
      </div>

      <FeedbackFooter filing={filing} />
    </fetcher.Form>
  );
}

function SentFrom({ page }: { page: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
      <Link2 className="size-3.5 shrink-0" />
      <span className="shrink-0">Sent from</span>
      <code className="truncate font-mono text-foreground">{page}</code>
    </div>
  );
}

function FeedbackFooter({ filing }: { filing: boolean }) {
  return (
    <DialogFooter className="gap-2 sm:gap-2">
      <DialogClose asChild>
        <Button type="button" variant="ghost">
          Cancel
        </Button>
      </DialogClose>
      <Button type="submit" disabled={filing}>
        {filing ? (
          <>
            <Loader2 className="animate-spin" />
            Filing the issue…
          </>
        ) : (
          <>
            <Send />
            File issue
          </>
        )}
      </Button>
    </DialogFooter>
  );
}
