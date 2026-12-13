// The hand-written part of each /lint/<rule> page: what the rule reports and why, an example it reports and one it
// accepts. Everything a rule states about itself (its ADN id, description, preset levels, fix, options and the exact
// message text) is read from the plugin by scripts/lint-pages.mjs, so only the prose below can drift, and
// `npm run check` fails if a rule has no entry here or an entry names no rule.
//
// `reports` and `notes` are HTML. `bad` and `good` are TypeScript source, escaped by the renderer.

export const LINT_DOCS = {
    'typed-parameters': {
        reports: `<p>A parameter of a contracted method or constructor with no type-bearing decorator: a constraint such as <code>@NotEmpty()</code>, or <code>@Defined()</code> for a value adorn can't type further. A type declared on a base class's method counts. Also a rest parameter of a contracted method, which collects arguments past the signature.</p>`,
        why: `<p>Every parameter of a contracted method is typed (DEC-119), and a call past the typed signature is refused. The runtime refuses most untyped parameters when the class is installed, but a defaulted or rest parameter does not count in <code>Function.length</code>, so at runtime it gets only the <code>ADN0001</code> development warning and every call that passes it is refused. The lint sees all of them in the source.</p>`,
        bad: `import { Contract, GreaterThan } from 'adorn';

@Contract()
class Jobs {
    run(@GreaterThan(0) n: number, label: string) {   // 'label' has no type
        return label.repeat(n);
    }
}`,
        good: `import { Contract, Defined, GreaterThan, NotEmpty, Optional } from 'adorn';

@Contract()
class Jobs {
    run(
        @GreaterThan(0) n: number,
        @NotEmpty() label: string,
        @Optional() @Defined() meta?: unknown,
    ) {
        return label.repeat(n);
    }
}`,
        notes: `<ul>
<li>Markers state no type: <code>@Optional()</code>, <code>@Default()</code>, <code>@Describe()</code>, <code>@Name()</code>, <code>@Sensitive()</code> and <code>@Telemetry</code> alone leave a position untyped.</li>
<li>A method is contracted when an installer reaches it (<code>@Contract()</code> on the class or <code>@Validate()</code> on the method) and it carries a clause or a type-bearing parameter decorator. An undecorated helper on a <code>@Contract()</code> class, and a bare <code>@Validate()</code>, are left alone.</li>
<li>A constructor is checked only when it is contracted: a type-bearing parameter decorator, or <code>@Requires</code>/<code>@Ensures</code> on the class. A constructor with no contract imposes no signature.</li>
<li>Under <code>extraArgs: 'allow'</code> a rest parameter is not reported (that is its stated fix), but an untyped fixed parameter still is. A TypeScript <code>this</code> parameter is not a position.</li>
</ul>`,
    },

    'relation-in-signature': {
        reports: `<p>An <code>Arg(i)</code> in a relation clause (<code>@Requires</code>, <code>@Ensures</code>, or a <code>contract()</code> spec's <code>requires</code>/<code>ensures</code>) that is past the signature, and an <code>Arg(i, ...path)</code> whose path names a property the parameter's TypeScript type does not have.</p>`,
        why: `<p>Past the signature, that argument is <code>undefined</code> in every call adorn accepts, so the clause is decided by absence alone; the runtime refuses such a clause at declaration, and the lint says so in the editor. A misspelt path reads <code>undefined</code> too, and an ordering with an <code>undefined</code> operand never holds, so the clause no longer says what it reads as. adorn has no data for a TypeScript type, so the path is checked through the type checker. For a <code>contract()</code> function the signature is its <code>params</code>, not the function's own parameter list; for a decorated method, its declared parameters.</p>`,
        bad: `import { Contract, Defined, GreaterThan, Requires, RelationContracts as R } from 'adorn';

@Contract()
class Packer {
    @Requires(R.GreaterThan(R.Arg(1, 'sise'), 0))      // 'sise' is not on { size: number }
    pack(@GreaterThan(0) n: number, @Defined() box: { size: number }) {
        return n * box.size;
    }
}`,
        good: `import { Contract, Defined, GreaterThan, Requires, RelationContracts as R } from 'adorn';

@Contract()
class Packer {
    @Requires(R.GreaterThan(R.Arg(1, 'size'), 0))
    pack(@GreaterThan(0) n: number, @Defined() box: { size: number }) {
        return n * box.size;
    }
}`,
        notes: `<p>With <code>extraArgs: 'allow'</code> an index past the signature is not reported: the extra argument can then be present.</p>`,
    },

    'optional-matches-ts': {
        reports: `<p>On a contracted method: a parameter TypeScript marks optional (<code>b?: T</code>) with no <code>@Optional()</code>, and a required parameter after an optional one. With <code>{defaults: true}</code> (the <code>strict</code> preset) also a TypeScript default (<code>b = 3</code>) with no <code>@Default()</code>.</p>`,
        why: `<p>TypeScript lets a caller omit <code>b?: T</code>, and adorn, which requires every typed position unless it is <code>@Optional()</code>, refuses the omitted argument: the types and the contract disagree. A required parameter after an optional one is refused when the class is installed, since a caller can omit only trailing arguments. A TypeScript default is honoured by enforcement, but no schema, doc or diff can see its value; <code>@Default()</code> publishes it.</p>`,
        bad: `import { Contract, NotEmpty } from 'adorn';

@Contract()
class Greeter {
    greet(@NotEmpty() name: string, @NotEmpty() title?: string) {   // TypeScript-optional, adorn-required
        return (title ? title + ' ' : '') + name;
    }
}`,
        good: `import { Contract, NotEmpty, Optional } from 'adorn';

@Contract()
class Greeter {
    greet(@NotEmpty() name: string, @Optional() @NotEmpty() title?: string) {
        return (title ? title + ' ' : '') + name;
    }
}`,
        notes: `<p>Under <code>{defaults: true}</code>, write <code>@Default(3) @GreaterThan(0) b = 3</code>: the decorator publishes the value and implies <code>@Optional()</code>. adorn does not check that the two values agree.</p>`,
    },

    'no-optional-on-required': {
        reports: `<p><code>@Optional()</code> or <code>@Default()</code> on a parameter TypeScript requires, such as <code>@Optional() days: number</code>.</p>`,
        why: `<p>adorn would accept the omitted argument, but no typed caller can omit it, so the marker states an option the types never offer. The schema and docs then advertise a parameter as optional that TypeScript callers must always pass. It shares <code>ADN0008</code> with <code>optional-matches-ts</code> and is a separate rule only so its severity can differ: a warning in <code>recommended</code>, an error in <code>strict</code>.</p>`,
        bad: `import { Contract, GreaterThan, Optional } from 'adorn';

@Contract()
class Forecast {
    days(@Optional() @GreaterThan(0) days: number) {
        return days ?? 3;
    }
}`,
        good: `import { Contract, GreaterThan, Optional } from 'adorn';

@Contract()
class Forecast {
    days(@Optional() @GreaterThan(0) days?: number) {
        return days ?? 3;
    }
}`,
        notes: `<p>The fix adds <code>?</code> when every later parameter is optional too. When a required parameter follows, adding <code>?</code> would not compile (TS1016), so the rule reports without a fix: drop the marker, or reorder the parameters.</p>`,
    },

    'shape-fields-typed': {
        reports: `<p>A class used as an exact shape (<code>@Shape(Dto)</code>, <code>Enforce.shape(Dto)</code> or <code>ObjectContracts.Shape(Dto)</code>) with an instance field that has no field decorator, including a field inherited from a base class.</p>`,
        why: `<p>A shape is exact by default: it accepts the keys of the fields that carry a field decorator and refuses every other own key. An undecorated field is therefore refused as an undeclared key, though the class declares it, and a value the class itself would produce fails its own shape.</p>`,
        bad: `import { Contract, CreateFieldDecorator, Shape, StringContracts as S } from 'adorn';

class Signup {
    @CreateFieldDecorator(S.Email()) email!: string;
    createdAt!: string;                                  // no field decorator
}

@Contract()
class Accounts {
    register(@Shape(Signup) body: Signup) { return body.email; }
}`,
        good: `import { Contract, CreateFieldDecorator, Shape, StringContracts as S } from 'adorn';

class Signup {
    @CreateFieldDecorator(S.Email()) email!: string;
    @CreateFieldDecorator(S.DateTime()) createdAt!: string;
}

@Contract()
class Accounts {
    register(@Shape(Signup) body: Signup) { return body.email; }
}`,
        notes: `<p>Static fields are not instance fields and are ignored. A shape opened with <code>{extra: 'allow'}</code> accepts the extra key and is not reported (that opt-out wants an <code>adorn-allow</code> reason, see <a href="/lint/justify-opt-out"><code>justify-opt-out</code></a>). A field typed on a base class and redeclared on the subclass is typed.</p>`,
    },

    'justify-opt-out': {
        reports: `<p>An opt-out of a strict default with no reason: <code>{extra: 'allow'}</code> passed to <code>Fields</code>, <code>Shape</code> or <code>Contracts.object</code>; <code>extraArgs: 'allow'</code> on <code>contract()</code>, <code>@Contract()</code> or <code>@Validate()</code>; and <code>disableGuardEnforcement()</code>. Also an <code>eslint-disable</code> comment naming an <code>adorn/</code> rule with no <code>-- &lt;reason&gt;</code>.</p>`,
        why: `<p>adorn is strict by default with explicit opt-outs, and an opt-out with no reason is indistinguishable from a mistake. The reason is a comment, <code>// adorn-allow: &lt;reason&gt;</code>, on the opt-out's own lines, the line directly above it, or the line directly above the statement that holds it. The runtime never reads it and the contract never stores it, so it changes no snapshot or diff.</p>`,
        bad: `import { ObjectContracts, StringContracts } from 'adorn';

const payload = ObjectContracts.Fields({ id: StringContracts.NotEmpty() }, { extra: 'allow' });`,
        good: `import { ObjectContracts, StringContracts } from 'adorn';

// adorn-allow: the upstream webhook adds fields we do not read
const payload = ObjectContracts.Fields({ id: StringContracts.NotEmpty() }, { extra: 'allow' });`,
        notes: `<p>Only an options object passed straight to an adorn call is an opt-out, so an unrelated <code>{extra: 'allow'}</code> is never reported. An empty <code>adorn-allow:</code> is reported. <code>adorn-allow</code> justifies an opt-out written in data; it does not suppress other findings. To keep a finding on purpose, use ESLint's own description: <code>// eslint-disable-next-line adorn/installer-present -- &lt;why&gt;</code>.</p>`,
    },

    'clause-below-validate': {
        reports: `<p>A <code>@Requires</code>, <code>@Ensures</code>, <code>@Returns</code> or <code>@EnabledWhen</code> written above <code>@Validate()</code> on the same method.</p>`,
        why: `<p>Method decorators apply bottom up, so a clause above <code>@Validate()</code> records after <code>@Validate()</code> has installed the wrapper, and is never enforced. The runtime refuses it at declaration; the lint moves the clause for you.</p>`,
        bad: `import { Ensures, GreaterThan, Validate, RelationContracts as R } from 'adorn';

class Counter {
    @Ensures(R.GreaterThan(R.Result(), 0))
    @Validate()
    next(@GreaterThan(0) n: number) { return n + 1; }
}`,
        good: `import { Ensures, GreaterThan, Validate, RelationContracts as R } from 'adorn';

class Counter {
    @Validate()
    @Ensures(R.GreaterThan(R.Result(), 0))
    next(@GreaterThan(0) n: number) { return n + 1; }
}`,
        notes: `<p>Class-level <code>@Contract()</code> runs after every member decorator, so its order never matters. A clause above a decorator that is not adorn's <code>Validate</code> is not reported.</p>`,
    },

    'contract-spec-shape': {
        reports: `<p>A <code>contract()</code> or <code>contract.checked()</code> spec whose <code>params</code> slot is <code>null</code>, <code>undefined</code>, a hole, a closure or a bare array; a required slot after an optional one; a function with more parameters than slots (unless <code>extraArgs: 'allow'</code>); and a TypeScript-optional or defaulted parameter on a required slot.</p>`,
        why: `<p><code>params</code> is the function's signature, one typed slot per parameter (DEC-115, DEC-118). Each of these shapes is refused when the spec is declared, or leaves a parameter no call can reach: a parameter with no slot is past the signature, so every call passing it is refused, and a default on a required slot can never apply.</p>`,
        bad: `import { contract, NumberContracts as N } from 'adorn';

export const add = contract(
    { params: [N.Finite()] },
    (x: number, y: number) => x + y,     // y has no slot
);`,
        good: `import { contract, NumberContracts as N } from 'adorn';

export const add = contract(
    { params: [N.Finite(), { descriptor: N.Finite(), optional: true }] },
    (x: number, y = 0) => x + y,
);`,
        notes: `<p>More slots than parameters is not reported: every slot is still checked, and it is how a version keeps validating a trailing input it no longer reads. A stack at one position is <code>{descriptor: [a, b]}</code>. For a value adorn can't type, use <code>Contracts.defined()</code>.</p>`,
    },

    'installer-present': {
        reports: `<p>Parameter constraints or clauses on a method of a class with no <code>@Contract()</code>, when the method has no <code>@Validate()</code> either. Also a constructor contract (a parameter constraint, or <code>@Requires</code>/<code>@Ensures</code> on the class) on a class with no <code>@Contract()</code>.</p>`,
        why: `<p>Decorators only record; an installer enforces. With nothing to install them, the constraints are never enforced and are missing from every projection, and nothing fails. The runtime reports the same problem in development as diagnostic <code>ADN0503</code>; the lint reports it before the code runs.</p>`,
        bad: `import { GreaterThan } from 'adorn';

class Billing {
    charge(@GreaterThan(0) cents: number) { return cents; }
}`,
        good: `import { Contract, GreaterThan } from 'adorn';

@Contract()
class Billing {
    charge(@GreaterThan(0) cents: number) { return cents; }
}`,
        notes: `<p>Markers alone record no contract, so <code>@Sensitive()</code> or <code>@Telemetry.value()</code> under <code>@Observe()</code> or <code>@Log()</code> needs no installer. A constructor contract is installed only by <code>@Contract()</code> on the class: <code>@Validate()</code> is a method decorator.</p>`,
    },

    'no-sensitive-to-adorn-sink': {
        reports: `<p>A value marked <code>@Sensitive</code> (a field, any field of a <code>@Sensitive</code> class, or a parameter) that reaches one of adorn's own emitters: a <code>@Log</code> method's parameter, or a violation-message parameter. The analysis follows the value through aliases, template interpolation and destructuring. It is the same analysis <code>adorn check</code> runs from the CLI.</p>`,
        why: `<p>adorn redacts by default, and a <code>@Sensitive</code> marking vetoes disclosure even when it is turned on. But JavaScript passes a primitive by value, so once <code>customer.ssn</code> is handed to a parameter, the link back to the <code>@Sensitive</code> field is gone, and the receiving parameter has to be marked too.</p>`,
        bad: `import { Log, Sensitive } from 'adorn';

class Customer { @Sensitive() ssn = ''; name = ''; }
class Audit { @Log() write(entry: string) { /* … */ } }

function record(c: Customer, audit: Audit) {
    audit.write(c.ssn);                    // Customer.ssn reaches @Log
}`,
        good: `import { Log, Sensitive } from 'adorn';

class Customer { @Sensitive() ssn = ''; name = ''; }
class Audit { @Log() write(@Sensitive() entry: string) { /* … */ } }

function record(c: Customer, audit: Audit) {
    audit.write(c.ssn);
}`,
        notes: `<p>Report-only, permanently: there is no fix, because the right fix (mark the receiver, or don't pass the value) is a judgement. adorn secures its own emitters, not a raw <code>console.log</code>, so that flow is out of scope, as is a derived value such as <code>c.ssn.slice(-4)</code>.</p>`,
    },

    'contract-coverage': {
        reports: `<p>An exported function, or a public method of an exported class, that takes input and has no contract. It covers exported function declarations, exported <code>const</code> function literals, <code>export {local}</code> lists and default exports; a <code>contract()</code> or <code>contract.checked()</code> call counts as covered.</p>`,
        why: `<p>At a boundary (an API handler, an LLM tool module) every input should be checked by a contract that also projects to the schema, docs and tests. This rule is the paradigm rather than a bug check, so it is off in <code>recommended</code> and an error in <code>strict</code>. <code>boundary(globs)</code> turns it on for just the files you name.</p>`,
        bad: `export function quote(city: string, days: number) {
    return city + ': ' + days + ' days';
}`,
        good: `import { contract, Contracts } from 'adorn';

export const quote = contract(
    { params: [Contracts.string.notEmpty(), Contracts.number.between(1, 14)] },
    function quote(city: string, days: number) {
        return city + ': ' + days + ' days';
    },
);`,
        notes: `<p>Skipped: functions and methods with no parameters, constructors (a constructor contract is optional), accessors, overload signatures, and private, protected or <code>#</code> members. To keep an uncovered export on purpose: <code>// eslint-disable-next-line adorn/contract-coverage -- &lt;why&gt;</code>.</p>`,
    },

    'no-ambient-effect': {
        reports: `<p>An ambient channel to the world in a file that declares a contracted step: an <code>import</code>, re-export or <code>require('&lt;literal&gt;')</code> of a module such as <code>fs</code>; a global <code>fetch</code>, <code>console</code>, <code>process</code>, a timer, <code>Date</code>, <code>Math.random</code>, <code>performance</code> or <code>crypto</code>'s random draws (written bare or as <code>globalThis.X</code>); and one of these globals passed on as a value, whose later uses could not be followed. The clock and chance have further doors too: an <code>Intl.DateTimeFormat</code> given no instant formats the current one, <code>new Date()</code> with no arguments reads the clock, <code>crypto.subtle</code> draws keys, <code>URL.createObjectURL</code> a random id. It is file-wide: a helper beside the step is reported as readily as the step itself.</p>`,
        why: `<p>The frame rule (DEC-139) sees a use only when it goes through a capability bag made by <code>capabilities()</code> and handed to the step as an argument. A channel reached without a bag is not empty of effects but unknown: a patched global cannot say which of two interleaved steps made the call, so adorn does not read one. Closing these channels is the lint's job (DEC-140); each report names the capability to use instead, or that there is none yet.</p>`,
        bad: `import { contract, Contracts } from 'adorn';
import type { Capabilities } from 'adorn';

export const now = contract(
    { params: [Contracts.defined()], effects: [{ world: 'clock', access: ['read'], scope: { clocks: ['wall'] } }] },
    (caps: Capabilities) => Date.now(),   // Date.now reaches the clock, not through the bag
);`,
        good: `import { contract, Contracts } from 'adorn';
import type { Capabilities } from 'adorn';

export const now = contract(
    { params: [Contracts.defined()], effects: [{ world: 'clock', access: ['read'], scope: { clocks: ['wall'] } }] },
    (caps: Capabilities) => caps.clock!.now(),
);`,
        notes: `<ul><li>It is file-wide and reads the whole file before reporting, so a channel in a helper above the step still counts.</li><li>Not read: a capability-less channel a library reaches for you, a module imported under a name the rule does not list, code in other files (<code>{scope: 'all'}</code> brings those in), and anything reached by an escape hatch (that is <code>no-escape-hatch</code>'s job).</li><li>The clock and chance have doors beyond the obvious names: an <code>Event</code>'s <code>timeStamp</code>, a <code>File</code> stamped with no <code>lastModified</code>, <code>AbortSignal.timeout</code>, <code>Buffer.allocUnsafe</code>, and the message channels that deliver on a later turn of the event loop.</li></ul>`,
    },

    'no-escape-hatch': {
        reports: `<p>An escape hatch in a file that declares a contracted step: <code>eval</code>, the <code>Function</code> constructor (including through a value's <code>.constructor</code>), a dynamic <code>import()</code>, <code>require</code> with a non-literal module name or used as a value, the <code>vm</code> module, <code>module.createRequire</code>, a native addon, <code>WebAssembly</code>, computed access to the global object or the global object passed on as a value, adorn's process-global registry (<code>Symbol.for('adorn.…')</code>), and the run-recorder seam (<code>adorn/observe</code>, <code>adorn/record</code>). A module named by a URL scheme other than <code>node:</code> (<code>data:</code>, <code>http:</code>, <code>blob:</code>, <code>file:</code> …) counts too, in any import or <code>require</code>. A hatch is reported where it is read, not only where it is called.</p>`,
        why: `<p>An escape hatch can reach any effect without a capability, and no static rule can follow where it leads, so a step that holds one has an unknown effect set, never an empty one. Because the effect set can no longer be read from the text, there is no <code>adorn-allow</code> opt-out for this rule (DEC-139): the hatch has to go.</p>`,
        bad: `import { contract, Contracts } from 'adorn';

export const load = contract(
    { params: [Contracts.defined()], effects: [] },
    (name: string) => import(name),   // a dynamic import() can load any module
);`,
        good: `import { contract, Contracts } from 'adorn';
import { parse } from './parser';

export const load = contract(
    { params: [Contracts.defined()], effects: [] },
    (text: string) => parse(text),
);`,
        notes: `<ul><li>There is no <code>adorn-allow</code> for this rule; the hatch must be removed, not justified.</li><li>A hatch is reported where it is read, not only where it is called: any read of a <code>.constructor</code> property, or <code>Symbol.for</code> read without being called on a key the rule can read, counts.</li><li>What a relative or package specifier resolves to is not judged here; a runner that must hold its code to the files it linted checks that where it loads them.</li></ul>`,
    },

    'no-module-state': {
        reports: `<p>Hidden mutable state in a file that declares a contracted step: a module-level <code>let</code> or <code>var</code>; a <code>static</code> field that is not <code>readonly</code>; from inside a function, a write through a module-level binding (<code>cache.last = x</code>, <code>Config.debug = true</code>) or a call that changes a built-in collection in place through one (<code>cache.set(k, v)</code>, <code>list.push(x)</code>); a write to the global object or a built-in anywhere (<code>globalThis.x = 1</code>, <code>Array.prototype.f = …</code>); and, from inside a function, handing on a module-level binding that holds a mutable value (<code>const m = cache</code>, <code>f(cache)</code>, <code>return cache</code>).</p>`,
        why: `<p>Module-level and static state is read and written by every call, and no capability mediates it, so a step that touches it has an effect its contract can never state (DEC-139). The fix is to pass the state in and out as a value, or to reach it through a capability the step is handed, such as <code>memory</code> or <code>rows</code>.</p>`,
        bad: `import { contract, Contracts } from 'adorn';

let count = 0;   // module-level mutable state every call shares

export const tick = contract(
    { params: [Contracts.defined()], effects: [] },
    (step: number) => count += step,
);`,
        good: `import { contract, Contracts } from 'adorn';

export const tick = contract(
    { params: [Contracts.defined(), Contracts.defined()], effects: [] },
    (count: number, step: number) => count + step,
);`,
        notes: `<ul><li>A binding whose own method of that name reads no <code>this</code> is not reported (<code>const box = {set: (x) =&gt; …}; box.set(1)</code>), and reading a member, iterating, or spreading into a copy hands nothing on.</li><li>Not seen: a method of another name that mutates its receiver, a value handed on at the top level, a member of a module binding handed on (<code>f(cache.rows)</code>), and state held in another module.</li><li>The mutating collection methods are a fixed set: <code>set</code>/<code>add</code>/<code>delete</code>/<code>clear</code>, and arrays' <code>push</code>, <code>pop</code>, <code>shift</code>, <code>splice</code>, <code>sort</code> and the like.</li></ul>`,
    },

    'explicit-locale': {
        reports: `<p>Formatting or comparison that falls back to the host's locale or time zone in a file that declares a contracted step: <code>toLocaleString</code>, <code>toLocaleDateString</code>, <code>toLocaleTimeString</code>, <code>toLocaleUpperCase</code>, <code>toLocaleLowerCase</code> and <code>localeCompare</code> called with no locale argument (or <code>undefined</code>); an <code>Intl</code> formatter, collator or segmenter made with no locale; an <code>Intl.DateTimeFormat</code> whose options are written in place and name no <code>timeZone</code>; and, when the config is typed, a <code>Date</code> formatted by a <code>toLocale*String</code> with no <code>timeZone</code> option, and a <code>Date</code>'s local-time reads (<code>getHours()</code>, <code>toString()</code> …), which use the host's zone.</p>`,
        why: `<p>The host's locale and time zone are an ambient input: the same step formats or orders text differently on another machine, so its output is not a function of its inputs alone. Naming the locale and <code>timeZone</code> makes the result depend only on what the step was given. Without type information only <code>getTimezoneOffset()</code> is read, the one such name no other type has.</p>`,
        bad: `import { contract, Contracts } from 'adorn';

export const money = contract(
    { params: [Contracts.defined()], effects: [] },
    (n: number) => n.toLocaleString(),   // no locale: formats in the host's locale
);`,
        good: `import { contract, Contracts } from 'adorn';

export const money = contract(
    { params: [Contracts.defined()], effects: [] },
    (n: number) => n.toLocaleString('en-GB'),
);`,
        notes: `<ul><li>A stated locale is not checked for being one the host actually has; options built elsewhere are not read, only those written in place.</li><li>For a <code>Date</code>, pass a <code>timeZone</code> in the options (<code>d.toLocaleString('en-GB', {timeZone: 'UTC'})</code>) and read its fields through a formatter rather than <code>getHours()</code> or <code>toString()</code>, which read the host's zone.</li><li>A step's reading of <code>process.env</code> is a separate channel, reported by <code>no-ambient-effect</code>.</li></ul>`,
    },

    'no-recursion': {
        reports: `<p>A function in a file that declares a contracted step that calls itself, directly or through other functions of the same file. The call graph is the file's own: named function declarations, <code>const f = () =&gt; …</code> and function expressions (including a named expression calling its own name), and class methods called as <code>this.m()</code> or <code>Class.m()</code>. A call inside a nested callback counts as a call by the enclosing named function.</p>`,
        why: `<p>Recursion leaves the call depth without a stated bound, so a step's termination and stack use cannot be read from its text (DEC-140). adorn has no way to state a termination measure, so the rule admits none; the fix is a bounded loop.</p>`,
        bad: `import { contract, Contracts } from 'adorn';

function fib(n: number): number {
    return n < 2 ? n : fib(n - 1) + fib(n - 2);   // fib calls itself: the depth has no stated bound
}

export const run = contract({ params: [Contracts.defined()], effects: [] }, fib);`,
        good: `import { contract, Contracts } from 'adorn';

function fib(n: number): number {
    let a = 0;
    let b = 1;
    for (let i = 0; i < n; i++) {
        const next = a + b;
        a = b;
        b = next;
    }
    return a;
}

export const run = contract({ params: [Contracts.defined()], effects: [] }, fib);`,
        notes: `<ul><li>Not seen: recursion through another file, through a function value passed around (<code>apply(f)</code>), or through a method reached any way other than <code>this</code> or the class name.</li><li>The whole file is read before the decision, so a helper above the step that recurses is reported once the step below brings the file into scope.</li></ul>`,
    },

    'pure-clauses': {
        reports: `<p>A write inside a contract clause written in place — a <code>requires</code> or <code>ensures</code> closure given to <code>contract()</code> / <code>contract.checked()</code>, or an <code>@Requires</code>, <code>@Ensures</code> or <code>@EnabledWhen</code>. The write is an assignment, <code>++</code>/<code>--</code> or <code>delete</code> whose target is declared outside the clause, or is a member of one of the clause's parameters (the caller's argument) or of <code>this</code>.</p>`,
        why: `<p>A clause is meant only to observe (DEC-140). A precondition or postcondition that writes state changes the very behaviour it checks, and the step then behaves differently when the checks are turned off, so the check is no longer a check. A clause should read its arguments and <code>this</code>, and nothing more.</p>`,
        bad: `import { contract, Contracts } from 'adorn';

export const report = contract(
    {
        params: [Contracts.defined()],
        ensures: [(result: string, o: { calls: number }) => { o.calls++; return result.length > 0; }],   // the clause mutates its argument 'o'
    },
    (o: { calls: number }) => String(o.calls),
);`,
        good: `import { contract, Contracts } from 'adorn';

export const report = contract(
    {
        params: [Contracts.defined()],
        ensures: [(result: string, o: { calls: number }) => result.length > 0],
    },
    (o: { calls: number }) => String(o.calls),
);`,
        notes: `<ul><li>Not seen: a mutating method call (<code>args.push(x)</code>), a clause given by name rather than written in place, and an effect through a capability or an ambient API (the ambient one is <code>no-ambient-effect</code>'s to report).</li><li>A class invariant is made of field contracts, not closures, so it is not read here.</li></ul>`,
    },

    'effects-declared': {
        reports: `<p>A contracted step in the file that states no effects: a <code>contract()</code> or <code>contract.checked()</code> spec written in place with no <code>effects</code> member, and a contracted method (a method under adorn's <code>@Contract</code> or <code>@Validate</code>) with no <code>@Effects</code>. An absent <code>effects</code> states nothing — the frame rule is not checked for that step and its effect set is unknown (DEC-139) — so a step that truly has none writes <code>effects: []</code>.</p>`,
        why: `<p>An absent <code>effects</code> states nothing: the frame rule cannot be checked for the step, and a snapshot does not claim it is empty. Under the effects preset "has effects" is the exception that is declared, so every step is made to say its effects, and one with none says so with an explicit <code>effects: []</code> (DEC-140).</p>`,
        bad: `import { contract, Contracts } from 'adorn';

export const add = contract(
    { params: [Contracts.defined(), Contracts.defined()] },   // no 'effects' member: states nothing
    (a: number, b: number) => a + b,
);`,
        good: `import { contract, Contracts } from 'adorn';

export const add = contract(
    { params: [Contracts.defined(), Contracts.defined()], effects: [] },
    (a: number, b: number) => a + b,
);`,
        notes: `<ul><li>A contracted method declares its set with <code>@Effects([…])</code>, or <code>@Effects([])</code> for none; it enforces by itself, so no <code>@Contract()</code> is needed alongside it.</li><li>Not reported: a spec built elsewhere or holding a spread (the rule cannot read its members), and a constructor contract (<code>@Effects</code> applies to methods).</li></ul>`,
    },
};

// The runtime's development diagnostics (DEC-131): the codes `setContractDiagnosticsSink` receives. DiagnosticCode is
// a type-only union, so this list is written out; each code is the lint id of the same problem where a rule exists.
export const RUNTIME_CODES = [
    ['ADN0001', 'An untyped defaulted or rest parameter past the signature of a contracted method.', 'typed-parameters'],
    ['ADN0002', 'An unsatisfiable constraint stack, on the installer and on <code>toolSchemaFrom</code>.', null],
    ['ADN0502', 'A <code>contract()</code> required slot a default can never reach.', 'contract-spec-shape'],
    ['ADN0503', 'Constraints that nothing installs: no <code>@Contract()</code>, no <code>@Validate()</code>.', 'installer-present'],
    ['ADN0507', 'A <code>@Telemetry</code> opt-in vetoed by <code>@Sensitive</code>.', null],
    ['ADN0508', 'A parameter decorator on a rest parameter, which types only the first argument it collects.', null],
    ['ADN0509', 'A field contract on a class no construction wrapper covers, whose field is defined with [[Define]] semantics (<code>useDefineForClassFields</code>), so assignments skip the contract.', null],
    ['ADN0510', 'An instance of the class held by one of its own static data properties (directly or in an array): a static initialiser or <code>static {}</code> block constructed it before <code>@Contract()</code> wrapped the class, so it was not checked.', null],
];
