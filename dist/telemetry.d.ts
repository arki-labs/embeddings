/**
 * Telemetry for embeddings. By default every model call is an OpenTelemetry span with a counter
 * (`observeEmbeddings`, used by the embedder, the sparse embedder and each reranker). `withTelemetry`
 * adds an opt-in `arki.embed` log event per call on top. Safe without an SDK: the API then does
 * nothing, and a telemetry fault never changes a result or hides an error.
 */
import type { Attributes } from '@opentelemetry/api';
import type { Reranker } from './rerank/index.js';
import type { Embedder, EmbeddingsLogger } from './types.js';
/**
 * Runs one model call inside an `embeddings.<operation>` span (`embeddings.embed`,
 * `embeddings.sparse_embed`, `embeddings.rerank`) and counts it in `embeddings.operations` by
 * `operation`, `provider` and `outcome` (`success`, `failure` for a returned failure, `error` for a
 * throw). A returned failure sets `failure.code`; the span status is error only when
 * `isFault(failure)` (model unavailable, bad output, configuration), not for a refused input, a rate
 * limit or a cancellation. Attributes are bounded: provider, model id, input count, dimensions. Never
 * the input texts, images, queries, documents, vectors, scores or API keys.
 */
export declare function observeEmbeddings<T>(operation: string, attributes: Attributes & {
    readonly 'embeddings.provider': string;
}, execute: () => Promise<T>): Promise<T>;
/**
 * A reranker's `rerank` with each call in an `embeddings.rerank` span, carrying the provider, the
 * model id and the document count. Every built-in reranker wraps its own `rerank` in this.
 */
export declare function traceRerank(provider: string, model: string, rerank: Reranker['rerank']): Reranker['rerank'];
/** Options `withTelemetry` takes. */
type TelemetryOptions = {
    /** Where the `arki.embed` events go. Default: `getLogger('arki:embeddings')`. */
    readonly log?: EmbeddingsLogger;
    /**
     * Put the input texts on the event (images as `'<image>'`). Default `false`: inputs carry emails,
     * names and tokens, and a log is the wrong place for them.
     */
    readonly recordInputs?: boolean;
};
/**
 * The same embedder with one `arki.embed` log event per `embed` call, at `info`, on top of the
 * default `embeddings.embed` span. Opt in when you want the call in your logs too: the event carries
 * the duration and, through `@arki/log/otel`, the active trace. Fields: `provider`, `model`, `dimensions`, `inputs` (the count), `tokenBasis`,
 * `tokens`, `requests`, `cacheHits`, `durationMs` and `outcome` (`'ok'` or the failure's code).
 * Input texts are left out unless `recordInputs: true`.
 *
 * Wrap it outside `withCache` to see hits, inside it to see only provider calls.
 *
 * @example
 * const embedder = withTelemetry(withCache(base)); // one event per call, cache hits counted
 */
export declare function withTelemetry(embedder: Embedder, options?: TelemetryOptions): Embedder;
export {};
//# sourceMappingURL=telemetry.d.ts.map