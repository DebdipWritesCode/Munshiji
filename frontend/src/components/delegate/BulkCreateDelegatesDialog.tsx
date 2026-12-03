import { useState } from "react";
import api from "@/api/axios";
import { toast } from "react-toastify";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

interface BulkCreateDelegatesDialogProps {
  score_sheet_id: number;
}

const parseNames = (text: string) =>
  text
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0);

const BulkCreateDelegatesDialog: React.FC<BulkCreateDelegatesDialogProps> = ({
  score_sheet_id,
}) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);

  const names = parseNames(text);

  const handleSubmit = async () => {
    if (names.length === 0) {
      toast.error("Enter at least one delegate name.");
      return;
    }

    setSubmitting(true);
    setProgress(0);

    // Create sequentially so delegate IDs (and therefore table order)
    // follow the order the names were typed in.
    const failed: string[] = [];
    for (const name of names) {
      try {
        await api.post("/create_delegate", { score_sheet_id, name });
      } catch (err: any) {
        failed.push(name);
        console.error(`Failed to create delegate "${name}"`, err);
      }
      setProgress((p) => p + 1);
    }

    const created = names.length - failed.length;
    setSubmitting(false);

    if (failed.length === 0) {
      toast.success(`${created} delegate${created === 1 ? "" : "s"} created!`);
      setText("");
      setOpen(false);
    } else {
      toast.error(
        `Created ${created} of ${names.length}. Failed: ${failed.join(", ")}`
      );
      // Leave only the failed names so they can be retried.
      setText(failed.join("\n"));
    }

    if (created > 0) {
      setTimeout(() => {
        window.location.reload();
      }, 600);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) setOpen(next);
      }}>
      <DialogTrigger asChild>
        <Button variant="outline" className="mt-2 border-green-600 text-green-700">
          Bulk Add Delegates
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Bulk Add Delegates</DialogTitle>
          <DialogDescription>
            Enter one delegate name per line. Blank lines are ignored.
          </DialogDescription>
        </DialogHeader>

        <textarea
          className="min-h-[220px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
          placeholder={"India\nFrance\nBrazil"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={submitting}
          autoFocus
        />

        <DialogFooter className="flex items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            {submitting
              ? `Creating ${progress} / ${names.length}...`
              : `${names.length} delegate${names.length === 1 ? "" : "s"}`}
          </p>
          <Button
            className="bg-green-600"
            onClick={handleSubmit}
            disabled={submitting || names.length === 0}>
            {submitting ? "Creating..." : `Add ${names.length || ""} Delegates`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BulkCreateDelegatesDialog;
