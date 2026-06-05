import { Field, InputType, registerEnumType } from '@nestjs/graphql';

export enum ReportReason {
  HARASSMENT = 'HARASSMENT',
  SPAM = 'SPAM',
  FALSE_INFO = 'FALSE_INFO',
  INAPPROPRIATE = 'INAPPROPRIATE',
  PRIVACY = 'PRIVACY',
  OTHER = 'OTHER',
}

registerEnumType(ReportReason, {
  name: 'ReportReason',
  description: 'Reason for reporting content',
});

@InputType()
export class CreateReportInput {
  @Field(() => String)
  tombstoneId: string;

  @Field(() => ReportReason)
  reason: ReportReason;

  @Field(() => String, { nullable: true })
  description?: string;
}
