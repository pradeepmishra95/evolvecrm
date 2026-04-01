'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTimeLabel } from '@/lib/date';
import { formatLeadStage } from '@/lib/lead';
import { formatOptionalValue, formatTitleLabel } from '@/lib/utils';
import { useLeadStore } from '@/store/use-lead-store';
import type { Lead, LeadStage } from '@/types/lead';

const walkInStageOptions: LeadStage[] = [
  'new',
  'follow-up-1',
  'follow-up-2',
  'follow-up-3',
  'trial-done',
  'enrolled',
  'lost',
];

interface WalkInRowValues {
  programInterestedIn: string;
  followUp1: string;
  followUp2: string;
  followUp3: string;
  stage: LeadStage;
}

interface WalkInEnquiryRowProps {
  lead: Lead;
  index: number;
}

function WalkInEnquiryRow({ lead, index }: WalkInEnquiryRowProps) {
  const updateLeadAsync = useLeadStore((state) => state.updateLeadAsync);
  const [isSaving, setIsSaving] = useState(false);
  const [values, setValues] = useState<WalkInRowValues>({
    programInterestedIn: lead.programInterestedIn ?? '',
    followUp1: lead.followUp1 ?? '',
    followUp2: lead.followUp2 ?? '',
    followUp3: lead.followUp3 ?? '',
    stage: lead.stage,
  });

  useEffect(() => {
    setValues({
      programInterestedIn: lead.programInterestedIn ?? '',
      followUp1: lead.followUp1 ?? '',
      followUp2: lead.followUp2 ?? '',
      followUp3: lead.followUp3 ?? '',
      stage: lead.stage,
    });
  }, [lead]);

  const saveRow = async () => {
    setIsSaving(true);

    try {
      await updateLeadAsync({
        id: lead.id,
        stage: values.stage,
        programInterestedIn: values.programInterestedIn,
        followUp1: values.followUp1,
        followUp2: values.followUp2,
        followUp3: values.followUp3,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <TableRow>
      <TableCell className="text-sm text-[var(--muted)]">{index + 1}</TableCell>
      <TableCell className="min-w-[180px] font-medium">{lead.name}</TableCell>
      <TableCell className="min-w-[140px]">{lead.phone}</TableCell>
      <TableCell className="min-w-[180px] text-sm text-[var(--muted)]">
        {formatDateTimeLabel(lead.createdAt)}
      </TableCell>
      <TableCell className="text-sm text-[var(--muted)]">
        {formatOptionalValue(lead.age)}
      </TableCell>
      <TableCell className="text-sm text-[var(--muted)]">
        {formatTitleLabel(lead.gender)}
      </TableCell>
      <TableCell className="min-w-[140px] text-sm text-[var(--muted)]">
        {formatTitleLabel(lead.trainingType)}
      </TableCell>
      <TableCell className="text-sm text-[var(--muted)]">
        {formatTitleLabel(lead.experience)}
      </TableCell>
      <TableCell className="min-w-[220px]">
        <Input
          value={values.programInterestedIn}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              programInterestedIn: event.target.value,
            }))
          }
          placeholder="MMA / PT / Calisthenics"
        />
      </TableCell>
      <TableCell className="min-w-[240px]">
        <Textarea
          value={values.followUp1}
          onChange={(event) =>
            setValues((current) => ({ ...current, followUp1: event.target.value }))
          }
          placeholder="What did he say in follow-up 1?"
          className="min-h-[110px]"
        />
      </TableCell>
      <TableCell className="min-w-[240px]">
        <Textarea
          value={values.followUp2}
          onChange={(event) =>
            setValues((current) => ({ ...current, followUp2: event.target.value }))
          }
          placeholder="What did he say in follow-up 2?"
          className="min-h-[110px]"
        />
      </TableCell>
      <TableCell className="min-w-[240px]">
        <Textarea
          value={values.followUp3}
          onChange={(event) =>
            setValues((current) => ({ ...current, followUp3: event.target.value }))
          }
          placeholder="What did he say in follow-up 3?"
          className="min-h-[110px]"
        />
      </TableCell>
      <TableCell className="min-w-[180px]">
        <Select
          value={values.stage}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              stage: event.target.value as LeadStage,
            }))
          }
        >
          {walkInStageOptions.map((stage) => (
            <option
              key={stage}
              value={stage}
              className="bg-[var(--panel)] text-[var(--text)]"
            >
              {formatLeadStage(stage)}
            </option>
          ))}
        </Select>
      </TableCell>
      <TableCell className="min-w-[120px]">
        <Button onClick={() => void saveRow()} isLoading={isSaving} size="sm">
          Save
        </Button>
      </TableCell>
    </TableRow>
  );
}

export function WalkInEnquiryTable() {
  const leads = useLeadStore((state) => state.leads);

  const walkInLeads = leads.filter((lead) => lead.source === 'walk-in');

  return (
    <Card>
      <CardHeader className="border-b border-[var(--border)] pb-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle>Walk-in Enquiries</CardTitle>
            <CardDescription>
              Excel-style listing for front-desk enquiries captured from the kiosk.
            </CardDescription>
          </div>

          <Link
            href="/kiosk"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-medium text-black transition hover:opacity-90"
          >
            Add Enquiry
          </Link>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table className="min-w-[2120px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Registered On</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Gender</TableHead>
              <TableHead>Training Type</TableHead>
              <TableHead>Experience</TableHead>
              <TableHead>Program Interested In</TableHead>
              <TableHead>Follow-up 1</TableHead>
              <TableHead>Follow-up 2</TableHead>
              <TableHead>Follow-up 3</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>

          <TableBody>
            {walkInLeads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={14} className="py-12 text-center text-[var(--muted)]">
                  No walk-in enquiries yet.
                </TableCell>
              </TableRow>
            ) : (
              walkInLeads.map((lead, index) => (
                <WalkInEnquiryRow key={lead.id} lead={lead} index={index} />
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default WalkInEnquiryTable;
