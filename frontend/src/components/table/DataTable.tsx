import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import React from "react";
import CreateParameterDialog from "../parameter/CreateParameterDialog";
import DelegateNameCell from "./DelegateNameCell";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { getTopDelegates } from "@/utils/scoresUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface CustomColumn<T> {
  id?: string;
  header: string | React.ReactNode;
  cell: (row: T) => React.ReactNode;
  parameterProps?: {
    id?: number;
    name?: string;
    rule_type?: string;
    is_special_parameter?: boolean;
    special_scores_rule?: string;
    special_length_rule?: string;
    score_weight?: number;
    length_weight?: number;
  };
}

const minWidth = "180px";

// Keeps the Delegate column pinned while the score columns scroll
// horizontally. Needs an opaque background (set per cell) so the
// scrolled content doesn't show through; the shadow marks the edge.
const stickyFirstColClass =
  "sticky left-0 z-10 shadow-[4px_0_6px_-2px_rgba(0,0,0,0.08)]";

interface DataTableProps<T> {
  columns: CustomColumn<T>[];
  data: T[];
}

const topColors = {
  0: "bg-yellow-50 border-l-4 border-l-yellow-500",
  1: "bg-purple-50 border-l-4 border-l-purple-600",
  2: "bg-cyan-50 border-l-4 border-l-cyan-500",
};

export function DataTable<T>({ columns, data }: DataTableProps<T>) {
  const scores = useSelector((state: RootState) => state.scores.scores);
  const top3DelegatesIds = getTopDelegates(scores, 3);

  return (
    // Only ONE element may scroll horizontally: the <Table> wrapper.
    // `position: sticky` pins to the nearest scrolling ancestor, so a second
    // overflow-x-auto box here would stop the Delegate column from sticking.
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden w-[90vw]">
      <div className="w-full">
        <Table className="min-w-full divide-y divide-gray-200">
          <TableHeader className="bg-gray-50">
            <TableRow>
              {columns.map((column, index) => (
                <TableHead
                  key={column.id ?? index}
                  className={`px-6 py-3 text-left text-md font-medium text-gray-500 uppercase tracking-wider ${
                    index === 0 ? stickyFirstColClass + " bg-gray-50 z-20" : ""
                  }`}
                  style={{ minWidth: minWidth || "150px" }} // Set minimum width
                >
                  <div className="flex justify-between items-center gap-2">
                    <p className="font-semibold">{column.header}</p>
                    {column.header !== "Delegate" &&
                    column.header !== "Total" ? (
                      <CreateParameterDialog
                        isCreate={false}
                        btn_Variant="ghost"
                        id={column.parameterProps?.id ?? undefined}
                        name={column.parameterProps?.name ?? ""}
                        rule_type={column.parameterProps?.rule_type ?? ""}
                        is_special_parameter={String(
                          column.parameterProps?.is_special_parameter ?? "false"
                        )}
                        special_scores_rule={
                          column.parameterProps?.special_scores_rule ?? ""
                        }
                        special_length_rule={
                          column.parameterProps?.special_length_rule ?? ""
                        }
                        score_weight={column.parameterProps?.score_weight ?? 0}
                        length_weight={
                          column.parameterProps?.length_weight ?? 0
                        }
                      />
                    ) : null}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white divide-y divide-gray-200">
            {data.length > 0 ? (
              data.map((row, rowIndex) => {
                const delegateId = (row as any).delegate_id as number;
                const topIndex = top3DelegatesIds.indexOf(delegateId);
                const rowClassName =
                  topIndex !== -1 ? topColors[topIndex as 0 | 1 | 2] : "";

                return (
                  <TableRow
                    key={rowIndex}
                    className={`hover:bg-gray-50 ${rowClassName}`}>
                    {columns.map((column, colIndex) => {
                      const isFirst = colIndex === 0;
                      const isLast = colIndex === columns.length - 1;

                      const borderClass = isFirst
                        ? "border-l-4"
                        : isLast
                        ? "border-r-4 border-l-0"
                        : "border-none";

                      return (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <TableCell
                                key={column.id ?? colIndex}
                                className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 ${
                                  isFirst ? stickyFirstColClass + " bg-white" : ""
                                } ${rowClassName} ${borderClass}`}
                                style={{ minWidth: minWidth || "150px" }}>
                                {column.header === "Delegate" ? (
                                  <DelegateNameCell
                                    delegateName={
                                      column.cell(row) &&
                                      (column.cell(row) as any).props &&
                                      (column.cell(row) as any).props.children
                                        ? ((column.cell(row) as any).props
                                            .children as string)
                                        : ""
                                    }
                                    delegate_id={
                                      (row as any).delegate_id as number
                                    }
                                  />
                                ) : (
                                  column.cell(row)
                                )}
                              </TableCell>
                            </TooltipTrigger>
                            <TooltipContent>
                              {column.header}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      );
                    })}
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="px-6 py-4 text-center text-sm text-gray-500">
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
