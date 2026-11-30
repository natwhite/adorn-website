// The searchable public-surface index for reference.html.
//
// Every runtime export of `adorn`, `adorn/schema`, `adorn/introspection`, `adorn/observe`, `adorn/privacy`,
// `adorn/test`, `adorn/otel` and `adorn/eslint` has exactly one entry here, and
// `npm run check` (scripts/check-reference.mjs) fails if an export is missing or an entry names
// something that no longer exists. That keeps the index from drifting from the library.
window.ADORN_REFERENCE = [
  // ---- Installation ----
  { name: 'Contract', module: 'adorn', cat: 'install', sig: "@Contract({extraArgs?: 'refuse' | 'allow', trust?: 'guard' | 'assert', construction?: 'none' | {params, requires?, ensures?}})", desc: 'Class decorator. Installs enforcement on every contracted method, field and constructor, and registers the class for every projection. Required: constraints without it do nothing. Every parameter of an installed method or contracted constructor must be typed, and a call past its typed signature is refused unless extraArgs is allow. When there is something to check at construction (a constructor contract or an instance field contract) it returns a validating subclass, which keeps instanceof, name, length and design:paramtypes, checks the constructor contract and then that every required field contract was established; construction: {params, requires, ensures} states the constructor contract as data, and construction: none keeps the class as written (refused when the constructor is contracted). trust classifies the input checks it installs (guard: enforced in production; assert: an internal self-check), defaulting to the process-wide default (guard unless changed with setDefaultTrust); postconditions are always assert (options type ContractOptions, values type ExtraArgs).' },
  { name: 'Validate', module: 'adorn', cat: 'install', sig: "@Validate({extraArgs?: 'refuse' | 'allow', trust?: 'guard' | 'assert'})", desc: 'Per-method alternative to @Contract(). Order-sensitive: decorators it should see must sit below it, and a clause or parameter decorator written above it throws at declaration.' },

  // ---- Numeric constraints ----
  { name: 'GreaterThan', module: 'adorn', cat: 'constraint', sig: '@GreaterThan(n)', desc: 'Exclusive lower bound → {exclusiveMinimum: n}.' },
  { name: 'GreaterThanEqual', module: 'adorn', cat: 'constraint', sig: '@GreaterThanEqual(n)', desc: 'Inclusive lower bound → {minimum: n}.' },
  { name: 'LessThan', module: 'adorn', cat: 'constraint', sig: '@LessThan(n)', desc: 'Exclusive upper bound → {exclusiveMaximum: n}.' },
  { name: 'LessThanEqual', module: 'adorn', cat: 'constraint', sig: '@LessThanEqual(n)', desc: 'Inclusive upper bound → {maximum: n}.' },
  { name: 'Between', module: 'adorn', cat: 'constraint', sig: '@Between(min, max)', desc: 'Inclusive range → {minimum, maximum}.' },
  { name: 'Integer', module: 'adorn', cat: 'constraint', sig: '@Integer()', desc: 'A whole number → {type: "integer"}.' },
  { name: 'MultipleOf', module: 'adorn', cat: 'constraint', sig: '@MultipleOf(n)', desc: 'Divisible by n → {multipleOf: n}.' },

  // ---- String constraints ----
  { name: 'StringMinLength', module: 'adorn', cat: 'constraint', sig: '@StringMinLength(n)', desc: 'String-only minimum length → {type: "string", minLength: n}.' },
  { name: 'MinLength', module: 'adorn', cat: 'constraint', sig: '@MinLength(n)', desc: 'Minimum length → {minLength: n}.' },
  { name: 'MaxLength', module: 'adorn', cat: 'constraint', sig: '@MaxLength(n)', desc: 'Maximum length → {maxLength: n}.' },
  { name: 'NotEmpty', module: 'adorn', cat: 'constraint', sig: '@NotEmpty()', desc: 'A non-empty string → {minLength: 1}. Whitespace-only strings count as non-empty.' },
  { name: 'Matches', module: 'adorn', cat: 'constraint', sig: '@Matches(pattern, flags?)', desc: 'Matches a regular expression → {pattern}.' },
  { name: 'Email', module: 'adorn', cat: 'constraint', sig: '@Email()', desc: 'A simple-shape ASCII email address (dot-atom local part, two or more domain labels, at most 254 characters) → {type: "string", format: "email"}.' },
  { name: 'Url', module: 'adorn', cat: 'constraint', sig: '@Url()', desc: 'A URL → {format: "uri"}.' },
  { name: 'Uuid', module: 'adorn', cat: 'constraint', sig: '@Uuid()', desc: 'A UUID → {format: "uuid"}. The predicate is at least as strict as the format keyword.' },
  { name: 'DateTime', module: 'adorn', cat: 'constraint', sig: '@DateTime()', desc: 'Strict RFC 3339 date-time with real calendar validation (not Date.parse) → {format: "date-time"}.' },
  { name: 'Ipv4', module: 'adorn', cat: 'constraint', sig: '@Ipv4()', desc: 'A dotted-quad IPv4 address → {format: "ipv4"}.' },
  { name: 'Format', module: 'adorn', cat: 'constraint', sig: "@Format('uuid' | 'date-time' | 'ipv4' | 'email' | 'hex' | 'iso-date' | 'e164-phone' | 'url-http' | …)", desc: 'Keyed alias for the validating string formats, including the named formats shared with Axiform: hex, lowercase-hex, digits, ascii-letters, iso-date, iso-datetime, email, e164-phone and url-http. Format("iso-datetime") is DateTime() and Format("email") is Email(), so each format has one definition.' },

  // ---- Membership & composition ----
  { name: 'OneOf', module: 'adorn', cat: 'constraint', sig: '@OneOf([...values])', desc: 'Strict === membership in a static set → {enum: [...]}. For a per-session set use EnumContracts.OneOf with toolSchemaFrom.' },
  { name: 'Const', module: 'adorn', cat: 'constraint', sig: '@Const(value)', desc: 'Exactly one literal → {const: value}.' },
  { name: 'ArrayOf', module: 'adorn', cat: 'compose', sig: '@ArrayOf(item, {minItems?, maxItems?})', desc: 'A list whose every element satisfies an inner descriptor. Nests, and a failure is localized to the element.' },
  { name: 'Dictionary', module: 'adorn', cat: 'compose', sig: '@Dictionary(value)', desc: 'An open Record<string, V> → {additionalProperties: <value>}. Not expressible in OpenAI strict mode.' },
  { name: 'Shape', module: 'adorn', cat: 'compose', sig: "@Shape(FieldClass, {extra?: 'allow'})", desc: "A DTO validated against another class's declared fields: builds a Fields descriptor from the fields that carry a field decorator (base classes included), so it is exact by default and stored like the equivalent Fields. @Optional() on a field lets its key be absent; {extra: 'allow'} opens it." },
  { name: 'Defined', module: 'adorn', cat: 'constraint', sig: '@Defined()', desc: 'Types a parameter as any value except undefined, for one adorn cannot type further (a store, a class instance, a callback). The decorator form of ValueContracts.Defined(). @Optional() @Defined() is any value, or absent.' },
  { name: 'Nullable', module: 'adorn', cat: 'compose', sig: '@Nullable(item)', desc: 'Widens any constraint to also accept null. Stays required in a tool schema (send a value or explicit null).' },

  // ---- Markers ----
  { name: 'Optional', module: 'adorn', cat: 'marker', sig: '@Optional()', desc: 'An absent (undefined) argument satisfies the position. Dropped from the tool schema\'s required list. Inheritance is required-wins. Marks a position without typing it; on a field, lets a Shape key be absent.' },
  { name: 'Default', module: 'adorn', cat: 'marker', sig: '@Default(value)', desc: 'Publishes a JSON default into the schema and implies @Optional. It does not inject the value at runtime.' },
  { name: 'Describe', module: 'adorn', cat: 'marker', sig: "@Describe('…')", desc: "The property's description in schemas and docs. Pure annotation." },
  { name: 'Tool', module: 'adorn', cat: 'marker', sig: "@Tool('…')", desc: 'The method/tool description: the tool schema\'s top-level description.' },
  { name: 'Sensitive', module: 'adorn', cat: 'privacy', sig: '@Sensitive(options?)', desc: 'Marks a field, parameter or class as sensitive. Vetoes value disclosure even under setValueDisclosure("all").' },
  { name: 'Telemetry', module: 'adorn', cat: 'privacy', sig: '@Telemetry.value() | .redact(strategy) | .result()', desc: 'Opts a parameter or the return value into disclosure on the observation path. None of them takes a name: the OpenTelemetry attribute is adorn.param.<name> for a declared @Name, else adorn.param.<index>.' },
  { name: 'Name', module: 'adorn', cat: 'marker', sig: "@Name('location')", desc: "Declares a parameter's name: the key of its tool-schema property, its contract-snapshot entry and its OpenTelemetry attribute, and the label in messages, facts and docs. It survives minification, where a name read from the source does not. Matches /^[A-Za-z_][A-Za-z0-9_]*$/, at most 64 characters, never __proto__, unique within a signature. Record-only: the position must still be typed. On a contract() slot the same name is {descriptor, name}." },

  // ---- Pre / postconditions ----
  { name: 'Requires', module: 'adorn', cat: 'condition', sig: '@Requires((...args) => boolean, description?) | @Requires(relation)', desc: 'Cross-parameter precondition checked before the call and blamed on the caller. A closure is enforced but not projectable; a RelationContracts clause is enforced the same way and also shown in generated docs. On a class (written below @Contract()) it is a precondition of the constructor.' },
  { name: 'EnabledWhen', module: 'adorn', cat: 'condition', sig: '@EnabledWhen((self, ...args) => boolean, description?)', desc: 'State-reading enabledness guard that receives the instance. Caller-blamed, never projected, and skipped (not flagged) by fuzzSequence.' },
  { name: 'Ensures', module: 'adorn', cat: 'condition', sig: '@Ensures((result, ...args) => boolean, description?) | @Ensures({predicate, capture?}) | @Ensures(relation)', desc: 'Postcondition on the settled result, blamed on the callee. result is typed unknown, so narrow it. The options form takes capture(...args), run at entry, whose frozen snapshot reaches the predicate as old. A RelationContracts clause is enforced the same way and also shown in generated docs. On a class (written below @Contract()) it is a postcondition of the constructor, and Result() is the new instance.' },
  { name: 'RelationContracts', module: 'adorn', cat: 'condition', sig: "RelationContracts.LessThan(Arg(0), Arg(1)) | .Equal(Result(), Old('n')) | .Satisfies(operand, d) | .All | .Any | .Not | .Implies", desc: 'Relational pre- and postconditions as data instead of closures. Operands are Result(...path), Arg(index, ...path), Old(...path) and Value(json); clauses are Equal, NotEqual, LessThan, LessThanEqual, GreaterThan, GreaterThanEqual, Satisfies, All, Any, Not and Implies. Enforced exactly as a closure is, and also named in the violation message and facts, shown in generated docs, and round-tripped through JSON. A built-in relation clause may be passed bare to @Requires, @Ensures or contract(); any other descriptor over the bindings goes in as {relation: d}.' },
  { name: 'normalise', module: 'adorn/introspection', cat: 'condition', sig: 'normalise(clause)', desc: "The normal form of a relational clause, as a descriptor that holds on exactly the bindings the clause holds on. Idempotent. It keeps adorn's semantics: Not(LessThan(a, b)) is not GreaterThanEqual(a, b), because incomparable operands fail every ordering." },
  { name: 'sameNormalForm', module: 'adorn/introspection', cat: 'condition', sig: 'sameNormalForm(a, b): boolean', desc: 'Whether two clauses have the same normal form, so a reworded clause (De Morgan, a mirrored comparison, reordered operands) can be told from a changed one. true means they hold on the same bindings; false shows nothing, because the rules are sound, not complete.' },
  { name: 'Returns', module: 'adorn', cat: 'condition', sig: '@Returns(descriptor)', desc: 'Reified postcondition: checked like a parameter constraint, and emitted into docs and schema as the return type.' },

  // ---- Method decorators ----
  { name: 'Log', module: 'adorn', cat: 'method', sig: '@Log()', desc: 'Logs each call with safe-by-default redaction.' },
  { name: 'Time', module: 'adorn', cat: 'method', sig: '@Time(options?)', desc: 'Measures duration, including async and Observable-like returns.' },
  { name: 'setTimingSink', module: 'adorn', cat: 'method', sig: 'setTimingSink(sink | null)', desc: 'Routes @Time measurements.' },
  { name: 'Observe', module: 'adorn', cat: 'observe', sig: '@Observe(options?: ObserveOptions)', desc: 'Opens an observation span over the sink, carrying a declared SpanKind.' },

  // ---- Fields ----
  { name: 'Enforce', module: 'adorn', cat: 'field', sig: '@Enforce.greaterThan(0) | .notEmpty() | .oneOf([...]) | …', desc: 'Field decorators that validate on assignment. Inherited: a subclass can strengthen but never weaken.' },
  { name: 'CreateFieldDecorator', module: 'adorn', cat: 'field', sig: 'CreateFieldDecorator(descriptor)', desc: 'Builds a field decorator over any descriptor, including your own.' },
  { name: 'installFieldContracts', module: 'adorn', cat: 'field', sig: 'installFieldContracts(ctor)', desc: 'The imperative field-contract installer.' },

  // ---- Descriptor namespaces ----
  { name: 'NumberContracts', module: 'adorn', cat: 'descriptor', sig: 'NumberContracts.Between(1, 10) | .GreaterThan | .Integer | …', desc: 'Numeric descriptors as plain data, the same ones the decorators record.' },
  { name: 'StringContracts', module: 'adorn', cat: 'descriptor', sig: 'StringContracts.NotEmpty() | .Uuid() | .Matches(re) | .StartsWith(prefix) | .EndsWith(suffix) | .Contains(part) | .Format(name) | …', desc: 'String length, pattern and format descriptors. Lengths count Unicode code points. StartsWith, EndsWith and Contains compare literal text by UTF-16 code units (case-sensitive, no normalisation or trimming) and project to an escaped, anchored pattern.' },
  { name: 'EnumContracts', module: 'adorn', cat: 'descriptor', sig: 'EnumContracts.OneOf([...]) | .Const(v)', desc: 'Membership descriptors, including runtime enums no decorator could express.' },
  { name: 'ArrayContracts', module: 'adorn', cat: 'descriptor', sig: 'ArrayContracts.ArrayOf(item, opts?)', desc: 'The list descriptor.' },
  { name: 'ObjectContracts', module: 'adorn', cat: 'descriptor', sig: "ObjectContracts.Fields({...}, {extra?: 'allow'}) | .Shape(Cls, {extra?}) | .Dictionary(v)", desc: "Object descriptors. Fields is the optional-aware object literal used to validate tool-call arguments. It is exact by default: an undeclared own key is refused at its path and the schema emits additionalProperties: false. Fields(fields, {extra: 'allow'}) (options type FieldsOptions) lets extra keys pass. Openness is per Fields, not inherited by nested objects." },
  { name: 'ValueContracts', module: 'adorn', cat: 'descriptor', sig: 'ValueContracts.Defined() | .Func()', desc: 'Defined() accepts any value except undefined: the type of a parameter or field adorn cannot type further. Func() accepts a function. Both are stored, rehydrated, generated by adorn/test and read by contractDiff. Schema fragments: {} and {not: {}}.' },
  { name: 'NullableContracts', module: 'adorn', cat: 'descriptor', sig: 'NullableContracts.Nullable(item)', desc: 'The nullable combinator as data.' },
  { name: 'BooleanContracts', module: 'adorn', cat: 'descriptor', sig: 'BooleanContracts.Bool()', desc: 'The boolean primitive as a descriptor — the data behind Contracts.bool.' },
  { name: 'TimeContracts', module: 'adorn', cat: 'descriptor', sig: "TimeContracts.Date({min?, max?}) | .Timestamp({min?, max?}) | .Duration({min?, max?}) | .LessThan('timestamp', left, right) | …", desc: 'Dates (RFC 3339 full-date), timestamps (RFC 3339 date-time, offset applied) and ISO 8601 durations (weeks, or days to seconds) read as exact instants and lengths, with optional inclusive bounds in the same text form. A value that is not a valid time is refused, never coerced, and a leap second or a sub-millisecond fraction is refused. Equal, NotEqual, LessThan, LessThanEqual, GreaterThan and GreaterThanEqual(type, left, right) compare two operands as times in a pre- or postcondition, where RelationContracts.LessThan would compare the strings; pass one as {relation: d}.' },
  { name: 'defineConstraint', module: 'adorn', cat: 'descriptor', sig: 'defineConstraint({kind, constraint, derive, describe, schema?, arbitrary?, locate?})', desc: 'Defines a first-class reified constraint that projects and validates exactly like a built-in.' },
  { name: 'constraintFromJSON', module: 'adorn', cat: 'descriptor', sig: 'constraintFromJSON(json)', desc: 'Rehydrates a constraint descriptor from its serialized JSON form by its registered identity — the inverse of the round-trip defineConstraint sets up.' },
  { name: 'Contracts', module: 'adorn', cat: 'descriptor', sig: "Contracts.number.between(1, 10) | .string.uuid() | .enum([...]) | .array(item) | .nullable(d) | .object({...}, {extra?}) | .defined() | .func() | .relation.lessThan(a, b) | .time.timestamp()", desc: 'Fluent facade over the *Contracts descriptor namespaces: the same factories grouped by the type they constrain, under lowercase names. Contracts.relation and Contracts.time hold the RelationContracts and TimeContracts members. Usable anywhere a descriptor is (Verify.check, contract(), toolSchemaFrom).' },

  // ---- Working with values ----
  { name: 'Verify', module: 'adorn', cat: 'values', sig: 'Verify.that(d, name, v) | Verify.check(d, name, v)', desc: 'Validates an unknown value. that throws; check returns a CheckResult. Both narrow to the output type, and failures carry path, expected, expectation (the checked descriptor\'s describe()) and params, plus rejectedBy when a composite names the inner rule that refused, and inputKeys for path positions that hold a caller-chosen key.' },
  { name: 'violationFromCheck', module: 'adorn/observe', cat: 'values', sig: 'violationFromCheck(result, {parameter?})', desc: 'Turns a failed check into ViolationFacts so it can be emitted on the observation stream.' },
  { name: 'numericBoundOf', module: 'adorn/observe', cat: 'values', sig: 'numericBoundOf(facts): {path, lower?, upper?} | undefined', desc: "Reads a refusal by a declared numeric bound as data, from a contract.checked verdict's facts or a violation event: where the bound is (path) and which side refused ({limit, inclusive}). Any other refusal returns undefined." },
  { name: 'contract', module: 'adorn', cat: 'values', sig: 'contract({params, requires, ensures, returns, observe, extraArgs}, fn) | contract.checked(spec, fn, {evaluate?})', desc: 'The functional twin of @Contract. params is the signature: one typed slot per parameter (a descriptor, {descriptor: [a, b]} for a stack, {descriptor, optional: true}, and name to declare the parameter\'s name; slot type ParamSlot), and a call past it is refused unless extraArgs is allow. Wraps a plain function with no class, settles async results, and runs the same oracles. contract.checked is the non-throwing twin: each call returns a ContractVerdict as data (ok/value, or band/index/facts/message on failure) instead of throwing, with no global state.' },
  { name: 'contractSpecOf', module: 'adorn', cat: 'values', sig: 'contractSpecOf(fn)', desc: 'Reads back the spec a contract()-wrapped function carries, for the fuzzer and other tooling.' },

  // ---- Projections (adorn/schema) ----
  { name: 'toolSchemaForMethod', module: 'adorn/schema', cat: 'projection', sig: "toolSchemaForMethod(Class, 'method' | 'constructor', {description?, provider?, strict?})", desc: 'The prescriptive LLM tool parameters object: tight required list, additionalProperties: false, optional OpenAI strict mode via {provider: "openai", strict: true}. Each property is keyed by the parameter\'s declared @Name, and a projected parameter without one throws, naming it and the fix. constructor projects the constructor as a create tool.' },
  { name: 'toolSchemaForFunction', module: 'adorn/schema', cat: 'projection', sig: 'toolSchemaForFunction(fn | spec, {name?, description?, provider?, strict?})', desc: 'The tool schema of a contract() function or a ContractSpec: properties keyed by each slot\'s name, required from the slots that are not optional, additionalProperties: false. The title defaults to the function\'s name, and a slot without a name throws (options type ToolSchemaForFunctionOptions).' },
  { name: 'toolSchemaFrom', module: 'adorn/schema', cat: 'projection', sig: 'toolSchemaFrom({name?, description?, params}, {provider?, strict?})', desc: 'The same tool schema built from named descriptors, for per-session schemas. Each key follows the @Name rule (so __proto__ and user-id are refused), and a spec that carries a name must be listed under that name.' },
  { name: 'schemaForClass', module: 'adorn/schema', cat: 'projection', sig: 'schemaForClass(Class)', desc: 'Descriptive JSON Schema (draft 2020-12) of what enforcement accepts. Under-claims rather than over-claims. A constrained constructor adds a constructor annotation (its argument tuple); the instance root is unchanged.' },
  { name: 'schemaForContracts', module: 'adorn/schema', cat: 'projection', sig: 'schemaForContracts()', desc: 'Schemas for every contracted class in the registry.' },
  { name: 'serializeSchema', module: 'adorn/schema', cat: 'projection', sig: 'serializeSchema(schema | schemas, options?)', desc: 'Stable JSON serialization of a schema projection.' },
  { name: 'generateSchema', module: 'adorn/schema', cat: 'projection', sig: 'generateSchema(options?)', desc: 'schemaForContracts + serializeSchema in one call. This is what `adorn schema` runs.' },
  { name: 'documentClass', module: 'adorn/schema', cat: 'projection', sig: 'documentClass(Class): ClassDoc', desc: 'The docs model for one class. A contracted constructor is ClassDoc.construction, rendered as new Class(...) above the methods. Each ParameterDoc says where its name came from (nameSource: declared, parsed or none).' },
  { name: 'documentContracts', module: 'adorn/schema', cat: 'projection', sig: 'documentContracts(): ClassDoc[]', desc: 'The docs model for every contracted class.' },
  { name: 'renderMarkdown', module: 'adorn/schema', cat: 'projection', sig: 'renderMarkdown(classes, options?)', desc: 'Renders docs models to Markdown.' },
  { name: 'generateMarkdown', module: 'adorn/schema', cat: 'projection', sig: 'generateMarkdown(options?)', desc: 'documentContracts + renderMarkdown. This is what `adorn docs` runs.' },

  // ---- Privacy review (adorn/privacy) ----
  { name: 'telemetryForClass', module: 'adorn/privacy', cat: 'projection', sig: 'telemetryForClass(Class): TelemetryReport', desc: 'Privacy review: what each parameter and return of a class is configured to disclose.' },
  { name: 'telemetryForContracts', module: 'adorn/privacy', cat: 'projection', sig: 'telemetryForContracts(): TelemetryReport', desc: 'Privacy review across every contracted class.' },
  { name: 'serializeTelemetry', module: 'adorn/privacy', cat: 'projection', sig: 'serializeTelemetry(report, options?)', desc: 'Renders a telemetry report, including its scanned denominator.' },
  { name: 'generateTelemetryReport', module: 'adorn/privacy', cat: 'projection', sig: 'generateTelemetryReport(options?)', desc: 'telemetryForContracts + serializeTelemetry.' },

  // ---- Configuration ----
  { name: 'setEnforcementMode', module: 'adorn', cat: 'config', sig: "setEnforcementMode('development' | 'production' | 'auto')", desc: 'The enforcement gate. auto follows NODE_ENV. Process-level: set once at startup.' },
  { name: 'setAssertEnforcement', module: 'adorn', cat: 'config', sig: 'setAssertEnforcement(enabled)', desc: 'Turns assert-trust contracts (internal self-checks) on or off.' },
  { name: 'setDefaultTrust', module: 'adorn', cat: 'config', sig: "setDefaultTrust('guard' | 'assert')", desc: 'Default trust for contracts that do not declare one.' },
  { name: 'enableGuardEnforcement', module: 'adorn', cat: 'config', sig: 'enableGuardEnforcement()', desc: 'Re-enables guard contracts.' },
  { name: 'disableGuardEnforcement', module: 'adorn', cat: 'config', sig: 'disableGuardEnforcement({confirm, reason})', desc: 'The only way to strip guard contracts. Requires explicit confirmation and a reason.' },
  { name: 'setViolationPolicy', module: 'adorn', cat: 'config', sig: "setViolationPolicy('throw' | 'warn' | handler)", desc: "What happens on a violation. 'warn' proceeds into the method, for staging a new contract over live traffic." },
  { name: 'setObservationVerbosity', module: 'adorn', cat: 'config', sig: "setObservationVerbosity('normal' | 'detailed')", desc: 'How much the observation path emits.' },
  { name: 'setValueDisclosure', module: 'adorn', cat: 'privacy', sig: "setValueDisclosure('none' | 'all')", desc: "Turns raw values back on in adorn's own emissions for local debugging. @Sensitive still vetoes." },
  { name: 'getValueDisclosure', module: 'adorn', cat: 'privacy', sig: 'getValueDisclosure()', desc: 'Reads the current disclosure setting.' },
  { name: 'setContractDiagnosticsEnabled', module: 'adorn', cat: 'config', sig: 'setContractDiagnosticsEnabled(on)', desc: 'Dev-mode diagnostics, such as the warning for constraints declared without @Contract().' },
  { name: 'setContractDiagnosticsSink', module: 'adorn', cat: 'config', sig: 'setContractDiagnosticsSink((message, {code, message}) => void | null)', desc: 'Routes diagnostics somewhere other than the console. Each one carries a stable ADN code as data (types AdornDiagnostic, DiagnosticCode, DiagnosticSink), the same id the adorn/eslint rule for that problem reports; a sink that reads only the message keeps working.' },
  { name: 'flushContractDiagnostics', module: 'adorn', cat: 'config', sig: 'flushContractDiagnostics()', desc: 'Emits any pending diagnostics immediately.' },

  // ---- Observability ----
  { name: 'setObservationSink', module: 'adorn', cat: 'observe', sig: 'setObservationSink(sink: ObservationSink)', desc: 'Installs the one around-shaped observation sink.' },
  { name: 'getObservationSink', module: 'adorn/observe', cat: 'observe', sig: 'getObservationSink()', desc: 'The installed sink. Use .record?.(event) to emit without decorators.' },
  { name: 'nextCallId', module: 'adorn/observe', cat: 'observe', sig: 'nextCallId(): number', desc: "The one shared, monotonic correlation-id sequence, so your ids never collide with adorn's." },
  { name: 'RETURN_INDEX', module: 'adorn/observe', cat: 'observe', sig: 'RETURN_INDEX', desc: 'Marks the return value in an EmittedValue.' },
  { name: 'settle', module: 'adorn/observe', cat: 'observe', sig: 'settle(operation, onSettle)', desc: 'The shared classifier for sync, thenable and observable values.' },
  { name: 'consoleObservationSink', module: 'adorn/observe', cat: 'observe', sig: 'consoleObservationSink', desc: 'A ready-made JSON-to-console sink. Opt-in: never installed automatically.' },
  { name: 'createConsoleObservationSink', module: 'adorn/observe', cat: 'observe', sig: 'createConsoleObservationSink(write?)', desc: 'A console sink with a custom line writer.' },

  // ---- Registry introspection ----
  { name: 'getContracts', module: 'adorn/introspection', cat: 'registry', sig: 'getContracts(target)', desc: 'Every method contract a class or prototype declares.' },
  { name: 'getContract', module: 'adorn/introspection', cat: 'registry', sig: 'getContract(target, key)', desc: 'The contract a method declares.' },
  { name: 'getContractedClasses', module: 'adorn/introspection', cat: 'registry', sig: 'getContractedClasses()', desc: 'Every class registered for projection. A class @Contract() wrapped for construction is listed as the validating subclass.' },
  { name: 'parameterNameOf', module: 'adorn/introspection', cat: 'registry', sig: "parameterNameOf(target, key, index): {name, source} | undefined", desc: "A parameter's name as every projection reads it: the effective @Name (source 'declared'), else the name read from the method's source text (source 'parsed': a label only, since a minifier renames it). key is a method name, or 'constructor' with the class as target." },
  { name: 'getContractsForClass', module: 'adorn/introspection', cat: 'registry', sig: 'getContractsForClass(Class)', desc: 'Method contracts declared on one class.' },
  { name: 'getFieldContract', module: 'adorn/introspection', cat: 'registry', sig: 'getFieldContract(target, field)', desc: 'The contract a field declares.' },
  { name: 'getFieldContracts', module: 'adorn/introspection', cat: 'registry', sig: 'getFieldContracts(target)', desc: 'Every field contract a class or prototype declares.' },
  { name: 'getFieldContractsForClass', module: 'adorn/introspection', cat: 'registry', sig: 'getFieldContractsForClass(Class)', desc: 'Field contracts declared on one class.' },
  { name: 'getEffectiveContract', module: 'adorn/introspection', cat: 'registry', sig: 'getEffectiveContract(target, method)', desc: 'What is in force for a method: the union across the prototype chain.' },
  { name: 'getEffectiveParameterConstraints', module: 'adorn/introspection', cat: 'registry', sig: 'getEffectiveParameterConstraints(target, method, index)', desc: 'Effective constraints on one parameter.' },
  { name: 'getEffectiveFieldContract', module: 'adorn/introspection', cat: 'registry', sig: 'getEffectiveFieldContract(target, field)', desc: 'What is in force for a field.' },
  { name: 'getEffectiveFieldConstraints', module: 'adorn/introspection', cat: 'registry', sig: 'getEffectiveFieldConstraints(target, field)', desc: 'Effective constraints on one field.' },
  { name: 'getEffectivePostconditions', module: 'adorn/introspection', cat: 'registry', sig: 'getEffectivePostconditions(target, method)', desc: 'Effective @Returns/@Ensures for a method.' },
  { name: 'getEffectivePreconditions', module: 'adorn/introspection', cat: 'registry', sig: 'getEffectivePreconditions(target, method)', desc: 'Effective @Requires for a method.' },
  { name: 'getEffectiveEnablednessGuards', module: 'adorn/introspection', cat: 'registry', sig: 'getEffectiveEnablednessGuards(target, method)', desc: 'Effective @EnabledWhen guards for a method.' },

  // ---- Oracles (adorn/introspection) ----
  { name: 'evaluatePreconditions', module: 'adorn/introspection', cat: 'oracle', sig: 'evaluatePreconditions(preconditions, args)', desc: 'The same function the runtime wrapper runs for @Requires, so a fuzzer checks exactly what enforcement enforces.' },
  { name: 'evaluatePostconditions', module: 'adorn/introspection', cat: 'oracle', sig: 'evaluatePostconditions(postconditions, result, args)', desc: 'The same function the wrapper runs for @Returns/@Ensures.' },
  { name: 'evaluateEnabledness', module: 'adorn/introspection', cat: 'oracle', sig: 'evaluateEnabledness(guards, self, args)', desc: 'The same function the wrapper runs for @EnabledWhen, against a live receiver.' },

  // ---- Contract diff (adorn/introspection) ----
  { name: 'contractDiff', module: 'adorn/introspection', cat: 'diff', sig: "contractDiff(old, next, {as?: 'input' | 'output', calls?: 'named' | 'positional'})", desc: 'Is a change between two versions of a contract breaking? Each position is compatible (proved), breaking (narrowed-input, widened-output or renamed-input, with a witness run through the real checks of both versions) or unknown (with the reason). The name band (name[i]) reads declared names: renaming or dropping one breaks a caller that sends arguments by name, adding one is compatible, and calls: positional reads names as labels. Takes snapshots, stored JSON, contract() functions, specs or two descriptors.' },
  { name: 'contractSnapshot', module: 'adorn/introspection', cat: 'diff', sig: "contractSnapshot(fn | spec | json) | contractSnapshot(Class.prototype, 'method') | contractSnapshot(Class, 'constructor')", desc: 'A contract as plain JSON, to store with a release and diff later. Records the signature (arity, extraArgs), each declared parameter name and, for an installed method or constructor, its trust; a method is read as it was installed. Diffing a constructor snapshot reports a new required constructor parameter as breaking and a new optional one as compatible.' },
  { name: 'fragmentImplies', module: 'adorn/introspection', cat: 'diff', sig: 'fragmentImplies(a, b)', desc: 'Whether every value descriptor a accepts also satisfies b: implies, does-not-imply with a checked witness, or unknown with the reason.' },

  // ---- adorn/test ----
  { name: 'fuzzMethod', module: 'adorn/test', cat: 'testing', sig: "fuzzMethod({target, method, subject?, numRuns?, seed?, determinism?})", desc: 'Property-based test of one method against its own contract. The result carries coverage, boundaryCandidates (literals read from relational clauses, and their neighbours), premises (how often each Implies premise held) and, with determinism: true, a second run of each passing case on a deep clone of its arguments. With no subject, a class @Contract() wraps for construction is built from generated constructor arguments, which shrink with the counterexample (finding.constructorArgs; result.constructorCoverage reports their generation). A constructor that throws is a construction-crash finding, one that leaves a field contract broken a construction-invariant-violation.' },
  { name: 'fuzzMethodAsync', module: 'adorn/test', cat: 'testing', sig: "fuzzMethodAsync({target, method, subject?, …})", desc: 'The async variant: postconditions are checked on the settled value.' },
  { name: 'fuzzClass', module: 'adorn/test', cat: 'testing', sig: 'fuzzClass(Class, {subject?, numRuns?, seed?})', desc: 'Fuzzes every contracted method of a class, each in isolation, with receivers built from the constructor when no subject is given.' },
  { name: 'fuzzClassAsync', module: 'adorn/test', cat: 'testing', sig: 'fuzzClassAsync(Class, options?)', desc: 'The async variant of fuzzClass.' },
  { name: 'fuzzFunction', module: 'adorn/test', cat: 'testing', sig: 'fuzzFunction(contractedFn, {numRuns?, seed?, gapFill?, determinism?})', desc: 'Fuzzes a contract()-wrapped function over the positions its params declare. A Contracts.defined() slot is filled from gapFill.' },
  { name: 'fuzzFunctionAsync', module: 'adorn/test', cat: 'testing', sig: 'fuzzFunctionAsync(contractedFn, options?)', desc: 'The async variant of fuzzFunction.' },
  { name: 'fuzzSequence', module: 'adorn/test', cat: 'testing', sig: 'fuzzSequence(Class, {subject?, numRuns?, maxSteps?, seed?})', desc: 'Stateful call-sequence tester: one evolving instance, @EnabledWhen-aware skipping, and invariants re-checked after every step. Premise counts are reported per command. With no subject, the start state is built from generated constructor arguments, reported with any finding.' },
  { name: 'fuzzSequenceAsync', module: 'adorn/test', cat: 'testing', sig: 'fuzzSequenceAsync(Class, options)', desc: 'The async variant of fuzzSequence.' },
  { name: 'formatFuzzReport', module: 'adorn/test', cat: 'testing', sig: 'formatFuzzReport(result | results, options?)', desc: 'Human-readable report: coverage, boundary candidates, premise counts (with a warning for a premise that never held), determinism counts, and the limits of a clean run.' },
  { name: 'formatSequenceReport', module: 'adorn/test', cat: 'testing', sig: 'formatSequenceReport(result, options?)', desc: 'Human-readable stateful-sequence report.' },
  { name: 'arbitraryForConstraint', module: 'adorn/test', cat: 'testing', sig: 'arbitraryForConstraint(descriptor, depth?)', desc: 'A fast-check arbitrary derived from one descriptor, or an explicit decline with the reason. The named formats, literal text (StartsWith, EndsWith, Contains) and TimeContracts dates, timestamps and durations are generated from their stated definitions, within stacked bounds.' },
  { name: 'arbitraryForParameter', module: 'adorn/test', cat: 'testing', sig: 'arbitraryForParameter(constraints, index, name?)', desc: "A sound arbitrary for a parameter's whole constraint stack." },
  { name: 'STARVATION_THRESHOLD', module: 'adorn/test', cat: 'testing', sig: 'STARVATION_THRESHOLD', desc: 'The share of rejected generations at which a run reports precondition starvation.' },

  // ---- adorn/otel ----
  { name: 'createOtelSink', module: 'adorn/otel', cat: 'otel', sig: 'createOtelSink(options?)', desc: 'An ObservationSink that maps scope to an active span, completed to a duration histogram, and violation to recordException plus a value-free event.' },
  { name: 'mapSpanKind', module: 'adorn/otel', cat: 'otel', sig: 'mapSpanKind(kind)', desc: "Maps adorn's SpanKind onto OpenTelemetry's." },
  { name: 'attributesFromValues', module: 'adorn/otel', cat: 'otel', sig: 'attributesFromValues(values, prefix?)', desc: 'Turns disclosed EmittedValues into span attributes.' },
  { name: 'violationAttributes', module: 'adorn/otel', cat: 'otel', sig: 'violationAttributes(facts, prefix?)', desc: 'Value-free span attributes for a violation.' },
  { name: 'ADORN_OTEL_VERSION', module: 'adorn/otel', cat: 'otel', sig: 'ADORN_OTEL_VERSION', desc: 'The instrumentation-scope version reported to OpenTelemetry.' },

  // ---- adorn/eslint ----
  { name: 'default', module: 'adorn/eslint', cat: 'lint', sig: "import adorn from 'adorn/eslint'", desc: 'The typescript-eslint plugin: {meta, rules, configs, boundary}. Add adorn.configs.recommended, adorn.configs.strict or ...adorn.boundary(globs) to a typed flat config (parserOptions.projectService). Every rule has a page under adorn-ts.dev/lint.' },
  { name: 'configs', module: 'adorn/eslint', cat: 'lint', sig: 'configs.recommended | configs.strict', desc: 'The two presets, as flat-config objects carrying the plugin. recommended reports code that is wrong whatever your style: a runtime refusal, or a contract that would silently go unenforced, moved to build time. strict makes every rule an error, asks for @Default() on a TypeScript default, and turns on contract coverage.' },
  { name: 'boundary', module: 'adorn/eslint', cat: 'lint', sig: "boundary(['src/api/**', 'src/tools/**'])", desc: 'recommended everywhere and strict (contract coverage included) on the given files, such as API handlers and LLM tool modules. Returns a config array to spread into a flat config; an empty or non-string glob list throws.' },
  { name: 'rules', module: 'adorn/eslint', cat: 'lint', sig: "rules['typed-parameters'] | …", desc: 'Every rule by its kebab name, configured as adorn/<name>. Each carries its ADN id in meta.docs.adornId and as the prefix of every message.' },
  { name: 'recommendedRules', module: 'adorn/eslint', cat: 'lint', sig: 'recommendedRules', desc: 'The rule levels of configs.recommended, as a plain rules object.' },
  { name: 'strictRules', module: 'adorn/eslint', cat: 'lint', sig: 'strictRules', desc: 'The rule levels of configs.strict, as a plain rules object.' },
];

window.ADORN_REFERENCE_CATEGORIES = {
  install: 'Installation',
  constraint: 'Parameter constraints',
  compose: 'Composition',
  marker: 'Markers',
  condition: 'Pre/postconditions',
  field: 'Fields',
  method: 'Method decorators',
  descriptor: 'Descriptors',
  values: 'Working with values',
  projection: 'Projections',
  config: 'Configuration',
  privacy: 'Privacy',
  observe: 'Observability',
  registry: 'Registry',
  oracle: 'Oracles',
  diff: 'Contract diff',
  testing: 'adorn/test',
  otel: 'adorn/otel',
  lint: 'adorn/eslint',
};
