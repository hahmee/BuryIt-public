import { Field, ObjectType, ID, registerEnumType } from '@nestjs/graphql';
import { ReportReason } from '../dto/create-report.input';

export enum ReportStatus {
  PENDING = 'PENDING',
  REVIEWED = 'REVIEWED',
  RESOLVED = 'RESOLVED',
  DISMISSED = 'DISMISSED',
}

registerEnumType(ReportStatus, {
  name: 'ReportStatus',
  description: 'Status of a report',
});

@ObjectType()
export class Report {
  @Field(() => ID)
  id: string;

  @Field()
  createdAt: Date;

  @Field(() => ReportReason)
  reason: ReportReason;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => String)
  reporterId: string;

  @Field(() => String)
  tombstoneId: string;

  @Field(() => ReportStatus)
  status: ReportStatus;

  @Field(() => Date, { nullable: true })
  resolvedAt?: Date;
}

@ObjectType()
export class ReportResult {
  @Field(() => Boolean)
  success: boolean;

  @Field(() => String, { nullable: true })
  message?: string;
}
