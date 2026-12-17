import { Status } from '../enums/status';

export interface DocumentStatus {
  id: number;
  npu: string;
  status: Status;
  createdAt: Date;
  updatedAt: Date;
}
