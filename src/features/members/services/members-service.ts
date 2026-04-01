import { mockMembers } from '@/data/mock/members';
import { mockPlans } from '@/data/mock/plans';
import type { Member, MemberPlan, MemberProgram, MemberStatus } from '@/types/member';

export interface CreateMemberInput {
  name: string;
  phone: string;
  program: MemberProgram;
  plan: MemberPlan;
  price: number;
  joinDate: string;
  expiryDate: string;
  status?: MemberStatus;
}

export interface UpdateMemberInput {
  id: string;
  program?: MemberProgram;
  plan?: MemberPlan;
  price?: number;
  joinDate?: string;
  expiryDate?: string;
  status?: MemberStatus;
}

interface MemberServiceResult<TData> {
  data: TData;
  error: Error | null;
}

interface FetchMembersResponse {
  members?: Member[];
  member?: Member | null;
  error?: string | null;
}

const defaultPriceByPlan = new Map<string, number>(
  [...mockPlans, ...mockMembers.map((member) => ({
    program: member.program,
    duration: member.plan,
    price: member.price,
  }))].map((entry) => [`${entry.program}:${entry.duration}`, entry.price])
);

const getDefaultMemberPrice = (
  program: MemberProgram,
  plan: MemberPlan,
  fallbackPrice?: number
) => fallbackPrice ?? defaultPriceByPlan.get(`${program}:${plan}`) ?? 0;

const toError = (message: string) => new Error(message);

export const membersService = {
  create(input: CreateMemberInput): Member {
    return {
      id: `mem_${crypto.randomUUID()}`,
      name: input.name.trim(),
      phone: input.phone.trim(),
      program: input.program,
      plan: input.plan,
      price: input.price,
      joinDate: input.joinDate,
      expiryDate: input.expiryDate,
      status: input.status ?? 'active',
    };
  },

  update(member: Member, input: UpdateMemberInput): Member {
    return {
      ...member,
      program: input.program ?? member.program,
      plan: input.plan ?? member.plan,
      price:
        input.price ?? getDefaultMemberPrice(member.program, member.plan, member.price),
      joinDate: input.joinDate ?? member.joinDate,
      expiryDate: input.expiryDate ?? member.expiryDate,
      status: input.status ?? member.status,
    };
  },

  async getAllMembers(): Promise<MemberServiceResult<Member[]>> {
    try {
      const response = await fetch('/api/members', { cache: 'no-store' });
      const payload = (await response.json()) as FetchMembersResponse;

      if (!response.ok) {
        return {
          data: payload.members ?? [],
          error: toError(payload.error ?? 'Members could not be loaded.'),
        };
      }

      return {
        data: payload.members ?? [],
        error: null,
      };
    } catch (error) {
      return {
        data: [],
        error:
          error instanceof Error ? error : toError('Members could not be loaded.'),
      };
    }
  },

  async createMember(
    input: CreateMemberInput,
    fallbackMember?: Member
  ): Promise<MemberServiceResult<Member | null>> {
    try {
      const response = await fetch('/api/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as FetchMembersResponse;

      if (!response.ok) {
        return {
          data: fallbackMember ?? payload.member ?? null,
          error: toError(payload.error ?? 'Member could not be created.'),
        };
      }

      return {
        data: payload.member ?? fallbackMember ?? null,
        error: null,
      };
    } catch (error) {
      return {
        data: fallbackMember ?? null,
        error:
          error instanceof Error ? error : toError('Member could not be created.'),
      };
    }
  },

  async updateMember(
    member: Member,
    input: UpdateMemberInput
  ): Promise<MemberServiceResult<Member | null>> {
    try {
      const response = await fetch('/api/members', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as FetchMembersResponse;

      if (!response.ok) {
        return {
          data: member,
          error: toError(payload.error ?? 'Member could not be updated.'),
        };
      }

      return {
        data: payload.member ?? member,
        error: null,
      };
    } catch (error) {
      return {
        data: member,
        error:
          error instanceof Error ? error : toError('Member could not be updated.'),
      };
    }
  },

  async deleteMember(): Promise<MemberServiceResult<boolean>> {
    return {
      data: false,
      error: toError('Member deletion is not enabled in the simplified CRM flow.'),
    };
  },
};
