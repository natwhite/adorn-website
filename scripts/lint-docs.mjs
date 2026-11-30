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
