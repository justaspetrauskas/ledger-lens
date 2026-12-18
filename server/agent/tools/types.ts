import type { UIMessageStreamWriter } from 'ai'
import type { LedgerMessage } from '../../../src/lib/chatMessage'

// Tools only push data parts to the UI, so evals can pass a plain recorder instead of a real stream.
export type DataWriter = Pick<UIMessageStreamWriter<LedgerMessage>, 'write'>
