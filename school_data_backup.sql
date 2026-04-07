--
-- PostgreSQL database dump
--

\restrict 7Gqmd5PnTkRvOCDAZbUl2bZ4bVIU5xCRelWzvb5wpOEILacQgZ6VQjAyf58YONy

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: academic_years; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.academic_years (
    id integer NOT NULL,
    school_id integer NOT NULL,
    year text NOT NULL,
    term text NOT NULL,
    is_current integer DEFAULT 0 NOT NULL,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.academic_years OWNER TO postgres;

--
-- Name: academic_years_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.academic_years_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.academic_years_id_seq OWNER TO postgres;

--
-- Name: academic_years_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.academic_years_id_seq OWNED BY public.academic_years.id;


--
-- Name: activity_log; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_log (
    id integer NOT NULL,
    school_id integer NOT NULL,
    event_type text NOT NULL,
    description text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.activity_log OWNER TO postgres;

--
-- Name: activity_log_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_log_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.activity_log_id_seq OWNER TO postgres;

--
-- Name: activity_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_log_id_seq OWNED BY public.activity_log.id;


--
-- Name: admins; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admins (
    id integer NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    school_id integer NOT NULL
);


ALTER TABLE public.admins OWNER TO postgres;

--
-- Name: admins_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admins_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admins_id_seq OWNER TO postgres;

--
-- Name: admins_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admins_id_seq OWNED BY public.admins.id;


--
-- Name: announcements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.announcements (
    id integer NOT NULL,
    school_id integer NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    author_name text NOT NULL,
    author_role text NOT NULL,
    target_audience text DEFAULT 'all'::text NOT NULL,
    is_pinned integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.announcements OWNER TO postgres;

--
-- Name: announcements_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.announcements_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.announcements_id_seq OWNER TO postgres;

--
-- Name: announcements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.announcements_id_seq OWNED BY public.announcements.id;


--
-- Name: assignments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.assignments (
    id integer NOT NULL,
    school_id integer NOT NULL,
    staff_id integer NOT NULL,
    subject_id integer,
    class text NOT NULL,
    title text NOT NULL,
    description text,
    due_date text,
    status text DEFAULT 'active'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.assignments OWNER TO postgres;

--
-- Name: assignments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.assignments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.assignments_id_seq OWNER TO postgres;

--
-- Name: assignments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.assignments_id_seq OWNED BY public.assignments.id;


--
-- Name: attendance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attendance (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    date date NOT NULL,
    status text DEFAULT 'present'::text NOT NULL,
    marked_by integer,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.attendance OWNER TO postgres;

--
-- Name: attendance_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.attendance_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.attendance_id_seq OWNER TO postgres;

--
-- Name: attendance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.attendance_id_seq OWNED BY public.attendance.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    school_id integer NOT NULL,
    admin_id integer,
    actor text NOT NULL,
    action text NOT NULL,
    entity text NOT NULL,
    entity_id text,
    details text,
    ip_address text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_id_seq OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: fee_structures; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fee_structures (
    id integer NOT NULL,
    name text NOT NULL,
    amount numeric(12,2) NOT NULL,
    due_date timestamp with time zone NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    school_id integer NOT NULL
);


ALTER TABLE public.fee_structures OWNER TO postgres;

--
-- Name: fee_structures_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.fee_structures_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.fee_structures_id_seq OWNER TO postgres;

--
-- Name: fee_structures_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.fee_structures_id_seq OWNED BY public.fee_structures.id;


--
-- Name: grades; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.grades (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    subject_id integer NOT NULL,
    academic_year_id integer NOT NULL,
    score numeric(6,2) NOT NULL,
    max_score numeric(6,2) DEFAULT 100 NOT NULL,
    grade text,
    remarks text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.grades OWNER TO postgres;

--
-- Name: grades_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.grades_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.grades_id_seq OWNER TO postgres;

--
-- Name: grades_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.grades_id_seq OWNED BY public.grades.id;


--
-- Name: invoices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.invoices (
    id integer NOT NULL,
    student_id integer NOT NULL,
    fee_structure_id integer NOT NULL,
    amount numeric(12,2) NOT NULL,
    amount_paid numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.invoices OWNER TO postgres;

--
-- Name: invoices_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.invoices_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.invoices_id_seq OWNER TO postgres;

--
-- Name: invoices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.invoices_id_seq OWNED BY public.invoices.id;


--
-- Name: mpesa_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.mpesa_transactions (
    id integer NOT NULL,
    school_id integer NOT NULL,
    invoice_id integer,
    checkout_request_id text,
    merchant_request_id text,
    phone text NOT NULL,
    amount numeric(12,2) NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    result_code text,
    result_desc text,
    mpesa_receipt_number text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.mpesa_transactions OWNER TO postgres;

--
-- Name: mpesa_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.mpesa_transactions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.mpesa_transactions_id_seq OWNER TO postgres;

--
-- Name: mpesa_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.mpesa_transactions_id_seq OWNED BY public.mpesa_transactions.id;


--
-- Name: parents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.parents (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.parents OWNER TO postgres;

--
-- Name: parents_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.parents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.parents_id_seq OWNER TO postgres;

--
-- Name: parents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.parents_id_seq OWNED BY public.parents.id;


--
-- Name: payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payments (
    id integer NOT NULL,
    invoice_id integer NOT NULL,
    student_id integer NOT NULL,
    amount numeric(12,2) NOT NULL,
    transaction_id text NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.payments OWNER TO postgres;

--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payments_id_seq OWNER TO postgres;

--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: schools; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.schools (
    id integer NOT NULL,
    name text NOT NULL,
    address text,
    phone text,
    email text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    mpesa_shortcode text,
    mpesa_consumer_key text,
    mpesa_consumer_secret text,
    mpesa_passkey text,
    mpesa_env text DEFAULT 'sandbox'::text,
    mpesa_callback_url text
);


ALTER TABLE public.schools OWNER TO postgres;

--
-- Name: schools_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.schools_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.schools_id_seq OWNER TO postgres;

--
-- Name: schools_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.schools_id_seq OWNED BY public.schools.id;


--
-- Name: session; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.session (
    sid character varying NOT NULL,
    sess json NOT NULL,
    expire timestamp(6) without time zone NOT NULL
);


ALTER TABLE public.session OWNER TO postgres;

--
-- Name: sms_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sms_logs (
    id integer NOT NULL,
    school_id integer NOT NULL,
    channel text DEFAULT 'sms'::text NOT NULL,
    message text NOT NULL,
    recipients integer DEFAULT 0 NOT NULL,
    sent integer DEFAULT 0 NOT NULL,
    failed integer DEFAULT 0 NOT NULL,
    triggered_by text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.sms_logs OWNER TO postgres;

--
-- Name: sms_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.sms_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sms_logs_id_seq OWNER TO postgres;

--
-- Name: sms_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.sms_logs_id_seq OWNED BY public.sms_logs.id;


--
-- Name: staff; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.staff (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    email text,
    phone text,
    role text DEFAULT 'teacher'::text NOT NULL,
    subject text,
    employee_number text,
    status text DEFAULT 'active'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    password_hash text
);


ALTER TABLE public.staff OWNER TO postgres;

--
-- Name: staff_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.staff_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.staff_id_seq OWNER TO postgres;

--
-- Name: staff_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.staff_id_seq OWNED BY public.staff.id;


--
-- Name: staff_invite_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.staff_invite_tokens (
    id integer NOT NULL,
    staff_id integer NOT NULL,
    token text NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    used_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.staff_invite_tokens OWNER TO postgres;

--
-- Name: staff_invite_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.staff_invite_tokens_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.staff_invite_tokens_id_seq OWNER TO postgres;

--
-- Name: staff_invite_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.staff_invite_tokens_id_seq OWNED BY public.staff_invite_tokens.id;


--
-- Name: student_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.student_accounts (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    admission_number text NOT NULL,
    password_hash text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.student_accounts OWNER TO postgres;

--
-- Name: student_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.student_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.student_accounts_id_seq OWNER TO postgres;

--
-- Name: student_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.student_accounts_id_seq OWNED BY public.student_accounts.id;


--
-- Name: student_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.student_documents (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    document_type character varying(80) NOT NULL,
    file_name character varying(255) NOT NULL,
    object_path text NOT NULL,
    file_size integer,
    mime_type character varying(120),
    uploaded_by integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.student_documents OWNER TO postgres;

--
-- Name: student_documents_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.student_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.student_documents_id_seq OWNER TO postgres;

--
-- Name: student_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.student_documents_id_seq OWNED BY public.student_documents.id;


--
-- Name: student_parents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.student_parents (
    student_id integer NOT NULL,
    parent_id integer NOT NULL
);


ALTER TABLE public.student_parents OWNER TO postgres;

--
-- Name: students; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.students (
    id integer NOT NULL,
    name text NOT NULL,
    admission_number text NOT NULL,
    class text NOT NULL,
    parent_phone text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    school_id integer NOT NULL,
    stream text,
    gender text,
    date_of_birth text,
    admission_date text,
    parent_name text,
    parent_email text,
    photo_url text
);


ALTER TABLE public.students OWNER TO postgres;

--
-- Name: students_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.students_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.students_id_seq OWNER TO postgres;

--
-- Name: students_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.students_id_seq OWNED BY public.students.id;


--
-- Name: subjects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.subjects (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    code text,
    class text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    category text
);


ALTER TABLE public.subjects OWNER TO postgres;

--
-- Name: subjects_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.subjects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.subjects_id_seq OWNER TO postgres;

--
-- Name: subjects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.subjects_id_seq OWNED BY public.subjects.id;


--
-- Name: timetable; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.timetable (
    id integer NOT NULL,
    school_id integer NOT NULL,
    staff_id integer,
    subject_id integer,
    class text NOT NULL,
    day_of_week text NOT NULL,
    start_time text NOT NULL,
    end_time text NOT NULL,
    room text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.timetable OWNER TO postgres;

--
-- Name: timetable_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.timetable_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.timetable_id_seq OWNER TO postgres;

--
-- Name: timetable_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.timetable_id_seq OWNED BY public.timetable.id;


--
-- Name: academic_years id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.academic_years ALTER COLUMN id SET DEFAULT nextval('public.academic_years_id_seq'::regclass);


--
-- Name: activity_log id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_log ALTER COLUMN id SET DEFAULT nextval('public.activity_log_id_seq'::regclass);


--
-- Name: admins id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admins ALTER COLUMN id SET DEFAULT nextval('public.admins_id_seq'::regclass);


--
-- Name: announcements id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements ALTER COLUMN id SET DEFAULT nextval('public.announcements_id_seq'::regclass);


--
-- Name: assignments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assignments ALTER COLUMN id SET DEFAULT nextval('public.assignments_id_seq'::regclass);


--
-- Name: attendance id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance ALTER COLUMN id SET DEFAULT nextval('public.attendance_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: fee_structures id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_structures ALTER COLUMN id SET DEFAULT nextval('public.fee_structures_id_seq'::regclass);


--
-- Name: grades id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.grades ALTER COLUMN id SET DEFAULT nextval('public.grades_id_seq'::regclass);


--
-- Name: invoices id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices ALTER COLUMN id SET DEFAULT nextval('public.invoices_id_seq'::regclass);


--
-- Name: mpesa_transactions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mpesa_transactions ALTER COLUMN id SET DEFAULT nextval('public.mpesa_transactions_id_seq'::regclass);


--
-- Name: parents id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parents ALTER COLUMN id SET DEFAULT nextval('public.parents_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: schools id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schools ALTER COLUMN id SET DEFAULT nextval('public.schools_id_seq'::regclass);


--
-- Name: sms_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_logs ALTER COLUMN id SET DEFAULT nextval('public.sms_logs_id_seq'::regclass);


--
-- Name: staff id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff ALTER COLUMN id SET DEFAULT nextval('public.staff_id_seq'::regclass);


--
-- Name: staff_invite_tokens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_invite_tokens ALTER COLUMN id SET DEFAULT nextval('public.staff_invite_tokens_id_seq'::regclass);


--
-- Name: student_accounts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_accounts ALTER COLUMN id SET DEFAULT nextval('public.student_accounts_id_seq'::regclass);


--
-- Name: student_documents id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_documents ALTER COLUMN id SET DEFAULT nextval('public.student_documents_id_seq'::regclass);


--
-- Name: students id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students ALTER COLUMN id SET DEFAULT nextval('public.students_id_seq'::regclass);


--
-- Name: subjects id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subjects ALTER COLUMN id SET DEFAULT nextval('public.subjects_id_seq'::regclass);


--
-- Name: timetable id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.timetable ALTER COLUMN id SET DEFAULT nextval('public.timetable_id_seq'::regclass);


--
-- Data for Name: academic_years; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.academic_years (id, school_id, year, term, is_current, start_date, end_date, created_at) FROM stdin;
1	1	2026	Term 1	1	\N	\N	2026-04-01 16:29:56.595416+00
2	1	2026	Term 2	0	\N	\N	2026-04-03 12:21:19.161536+00
3	1	2026	Term 3	0	\N	\N	2026-04-03 12:21:25.72282+00
4	1	2025	Term 1	0	\N	\N	2026-04-03 15:17:07.606002+00
5	1	2025	Term 2	0	\N	\N	2026-04-03 15:17:07.606002+00
6	1	2025	Term 3	0	\N	\N	2026-04-03 15:17:07.606002+00
\.


--
-- Data for Name: activity_log; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.activity_log (id, school_id, event_type, description, created_at) FROM stdin;
\.


--
-- Data for Name: admins; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admins (id, email, password_hash, name, created_at, school_id) FROM stdin;
1	admin@school.com	$2b$10$TGUhSipaD8ZaZJFem31V5OgvQr3Pq30adMzIJz8pZIG7CpFeyBODK	School Admin	2026-04-01 14:55:51.504018+00	1
\.


--
-- Data for Name: announcements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.announcements (id, school_id, title, body, author_name, author_role, target_audience, is_pinned, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: assignments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.assignments (id, school_id, staff_id, subject_id, class, title, description, due_date, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: attendance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attendance (id, school_id, student_id, date, status, marked_by, notes, created_at) FROM stdin;
1	1	1	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
2	1	2	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
3	1	3	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
4	1	4	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
5	1	5	2026-04-03	absent	4	\N	2026-04-06 21:15:11.127652+00
6	1	6	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
7	1	7	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
8	1	8	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
9	1	9	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
10	1	10	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
11	1	11	2026-04-03	late	4	\N	2026-04-06 21:15:11.127652+00
12	1	12	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
13	1	13	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
14	1	14	2026-04-03	present	4	\N	2026-04-06 21:15:11.127652+00
15	1	15	2026-04-03	late	4	\N	2026-04-06 21:15:11.127652+00
16	1	1	2026-04-02	late	4	\N	2026-04-06 21:15:11.127652+00
17	1	2	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
18	1	3	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
19	1	4	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
20	1	5	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
21	1	6	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
22	1	7	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
23	1	8	2026-04-02	late	4	\N	2026-04-06 21:15:11.127652+00
24	1	9	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
25	1	10	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
26	1	11	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
27	1	12	2026-04-02	absent	4	\N	2026-04-06 21:15:11.127652+00
28	1	13	2026-04-02	absent	4	\N	2026-04-06 21:15:11.127652+00
29	1	14	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
30	1	15	2026-04-02	present	4	\N	2026-04-06 21:15:11.127652+00
31	1	1	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
32	1	2	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
33	1	3	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
34	1	4	2026-04-01	late	4	\N	2026-04-06 21:15:11.127652+00
35	1	5	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
36	1	6	2026-04-01	absent	4	\N	2026-04-06 21:15:11.127652+00
37	1	7	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
38	1	8	2026-04-01	late	4	\N	2026-04-06 21:15:11.127652+00
39	1	9	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
40	1	10	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
41	1	11	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
42	1	12	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
43	1	13	2026-04-01	late	4	\N	2026-04-06 21:15:11.127652+00
44	1	14	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
45	1	15	2026-04-01	present	4	\N	2026-04-06 21:15:11.127652+00
46	1	1	2026-03-31	late	4	\N	2026-04-06 21:15:11.127652+00
47	1	2	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
48	1	3	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
49	1	4	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
50	1	5	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
51	1	6	2026-03-31	absent	4	\N	2026-04-06 21:15:11.127652+00
52	1	7	2026-03-31	late	4	\N	2026-04-06 21:15:11.127652+00
53	1	8	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
54	1	9	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
55	1	10	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
56	1	11	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
57	1	12	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
58	1	13	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
59	1	14	2026-03-31	present	4	\N	2026-04-06 21:15:11.127652+00
60	1	15	2026-03-31	absent	4	\N	2026-04-06 21:15:11.127652+00
61	1	1	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
62	1	2	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
63	1	3	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
64	1	4	2026-03-30	late	4	\N	2026-04-06 21:15:11.127652+00
65	1	5	2026-03-30	absent	4	\N	2026-04-06 21:15:11.127652+00
66	1	6	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
67	1	7	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
68	1	8	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
69	1	9	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
70	1	10	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
71	1	11	2026-03-30	absent	4	\N	2026-04-06 21:15:11.127652+00
72	1	12	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
73	1	13	2026-03-30	absent	4	\N	2026-04-06 21:15:11.127652+00
74	1	14	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
75	1	15	2026-03-30	present	4	\N	2026-04-06 21:15:11.127652+00
76	1	1	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
77	1	2	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
78	1	3	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
79	1	4	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
80	1	5	2026-04-06	late	4	\N	2026-04-06 21:15:14.99769+00
81	1	6	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
82	1	7	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
83	1	8	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
84	1	9	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
85	1	10	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
86	1	11	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
87	1	12	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
88	1	13	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
89	1	14	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
90	1	15	2026-04-06	present	4	\N	2026-04-06 21:15:14.99769+00
91	1	16	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
92	1	16	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
93	1	16	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
94	1	16	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
95	1	16	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
96	1	17	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
97	1	17	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
98	1	17	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
99	1	17	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
100	1	17	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
101	1	18	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
102	1	18	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
103	1	18	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
104	1	18	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
105	1	18	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
106	1	19	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
107	1	19	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
108	1	19	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
109	1	19	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
110	1	19	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
111	1	20	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
112	1	20	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
113	1	20	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
114	1	20	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
115	1	20	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
116	1	21	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
117	1	21	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
118	1	21	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
119	1	21	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
120	1	21	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
121	1	22	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
122	1	22	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
123	1	22	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
124	1	22	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
125	1	22	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
126	1	23	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
127	1	23	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
128	1	23	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
129	1	23	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
130	1	23	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
131	1	24	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
132	1	24	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
133	1	24	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
134	1	24	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
135	1	24	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
136	1	25	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
137	1	25	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
138	1	25	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
139	1	25	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
140	1	25	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
141	1	26	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
142	1	26	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
143	1	26	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
144	1	26	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
145	1	26	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
146	1	27	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
147	1	27	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
148	1	27	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
149	1	27	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
150	1	27	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
151	1	28	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
152	1	28	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
153	1	28	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
154	1	28	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
155	1	28	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
156	1	29	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
157	1	29	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
158	1	29	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
159	1	29	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
160	1	29	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
161	1	30	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
162	1	30	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
163	1	30	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
164	1	30	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
165	1	30	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
166	1	31	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
167	1	31	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
168	1	31	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
169	1	31	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
170	1	31	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
171	1	32	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
172	1	32	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
173	1	32	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
174	1	32	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
175	1	32	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
176	1	33	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
177	1	33	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
178	1	33	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
179	1	33	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
180	1	33	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
181	1	34	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
182	1	34	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
183	1	34	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
184	1	34	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
185	1	34	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
186	1	35	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
187	1	35	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
188	1	35	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
189	1	35	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
190	1	35	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
191	1	36	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
192	1	36	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
193	1	36	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
194	1	36	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
195	1	36	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
196	1	37	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
197	1	37	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
198	1	37	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
199	1	37	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
200	1	37	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
201	1	38	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
202	1	38	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
203	1	38	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
204	1	38	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
205	1	38	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
206	1	39	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
207	1	39	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
208	1	39	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
209	1	39	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
210	1	39	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
211	1	40	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
212	1	40	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
213	1	40	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
214	1	40	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
215	1	40	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
216	1	41	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
217	1	41	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
218	1	41	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
219	1	41	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
220	1	41	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
221	1	42	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
222	1	42	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
223	1	42	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
224	1	42	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
225	1	42	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
226	1	43	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
227	1	43	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
228	1	43	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
229	1	43	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
230	1	43	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
231	1	44	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
232	1	44	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
233	1	44	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
234	1	44	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
235	1	44	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
236	1	45	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
237	1	45	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
238	1	45	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
239	1	45	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
240	1	45	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
241	1	46	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
242	1	46	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
243	1	46	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
244	1	46	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
245	1	46	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
246	1	47	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
247	1	47	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
248	1	47	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
249	1	47	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
250	1	47	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
251	1	48	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
252	1	48	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
253	1	48	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
254	1	48	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
255	1	48	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
256	1	49	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
257	1	49	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
258	1	49	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
259	1	49	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
260	1	49	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
261	1	50	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
262	1	50	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
263	1	50	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
264	1	50	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
265	1	50	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
266	1	51	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
267	1	51	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
268	1	51	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
269	1	51	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
270	1	51	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
271	1	52	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
272	1	52	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
273	1	52	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
274	1	52	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
275	1	52	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
276	1	53	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
277	1	53	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
278	1	53	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
279	1	53	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
280	1	53	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
281	1	54	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
282	1	54	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
283	1	54	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
284	1	54	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
285	1	54	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
286	1	55	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
287	1	55	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
288	1	55	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
289	1	55	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
290	1	55	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
291	1	56	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
292	1	56	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
293	1	56	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
294	1	56	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
295	1	56	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
296	1	57	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
297	1	57	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
298	1	57	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
299	1	57	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
300	1	57	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
301	1	58	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
302	1	58	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
303	1	58	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
304	1	58	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
305	1	58	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
306	1	59	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
307	1	59	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
308	1	59	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
309	1	59	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
310	1	59	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
311	1	60	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
312	1	60	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
313	1	60	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
314	1	60	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
315	1	60	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
316	1	61	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
317	1	61	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
318	1	61	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
319	1	61	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
320	1	61	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
321	1	62	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
322	1	62	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
323	1	62	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
324	1	62	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
325	1	62	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
326	1	63	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
327	1	63	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
328	1	63	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
329	1	63	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
330	1	63	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
331	1	64	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
332	1	64	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
333	1	64	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
334	1	64	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
335	1	64	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
336	1	65	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
337	1	65	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
338	1	65	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
339	1	65	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
340	1	65	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
341	1	66	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
342	1	66	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
343	1	66	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
344	1	66	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
345	1	66	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
346	1	67	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
347	1	67	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
348	1	67	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
349	1	67	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
350	1	67	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
351	1	68	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
352	1	68	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
353	1	68	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
354	1	68	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
355	1	68	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
356	1	69	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
357	1	69	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
358	1	69	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
359	1	69	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
360	1	69	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
361	1	70	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
362	1	70	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
363	1	70	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
364	1	70	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
365	1	70	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
366	1	71	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
367	1	71	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
368	1	71	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
369	1	71	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
370	1	71	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
371	1	72	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
372	1	72	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
373	1	72	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
374	1	72	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
375	1	72	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
376	1	73	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
377	1	73	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
378	1	73	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
379	1	73	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
380	1	73	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
381	1	74	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
382	1	74	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
383	1	74	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
384	1	74	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
385	1	74	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
386	1	75	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
387	1	75	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
388	1	75	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
389	1	75	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
390	1	75	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
391	1	76	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
392	1	76	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
393	1	76	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
394	1	76	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
395	1	76	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
396	1	77	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
397	1	77	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
398	1	77	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
399	1	77	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
400	1	77	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
401	1	78	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
402	1	78	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
403	1	78	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
404	1	78	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
405	1	78	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
406	1	79	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
407	1	79	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
408	1	79	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
409	1	79	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
410	1	79	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
411	1	80	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
412	1	80	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
413	1	80	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
414	1	80	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
415	1	80	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
416	1	81	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
417	1	81	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
418	1	81	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
419	1	81	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
420	1	81	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
421	1	82	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
422	1	82	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
423	1	82	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
424	1	82	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
425	1	82	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
426	1	83	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
427	1	83	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
428	1	83	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
429	1	83	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
430	1	83	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
431	1	84	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
432	1	84	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
433	1	84	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
434	1	84	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
435	1	84	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
436	1	85	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
437	1	85	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
438	1	85	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
439	1	85	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
440	1	85	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
441	1	86	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
442	1	86	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
443	1	86	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
444	1	86	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
445	1	86	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
446	1	87	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
447	1	87	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
448	1	87	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
449	1	87	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
450	1	87	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
451	1	88	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
452	1	88	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
453	1	88	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
454	1	88	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
455	1	88	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
456	1	89	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
457	1	89	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
458	1	89	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
459	1	89	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
460	1	89	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
461	1	90	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
462	1	90	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
463	1	90	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
464	1	90	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
465	1	90	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
466	1	91	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
467	1	91	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
468	1	91	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
469	1	91	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
470	1	91	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
471	1	92	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
472	1	92	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
473	1	92	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
474	1	92	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
475	1	92	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
476	1	93	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
477	1	93	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
478	1	93	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
479	1	93	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
480	1	93	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
481	1	94	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
482	1	94	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
483	1	94	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
484	1	94	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
485	1	94	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
486	1	95	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
487	1	95	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
488	1	95	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
489	1	95	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
490	1	95	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
491	1	96	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
492	1	96	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
493	1	96	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
494	1	96	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
495	1	96	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
496	1	97	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
497	1	97	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
498	1	97	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
499	1	97	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
500	1	97	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
501	1	98	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
502	1	98	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
503	1	98	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
504	1	98	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
505	1	98	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
506	1	99	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
507	1	99	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
508	1	99	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
509	1	99	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
510	1	99	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
511	1	100	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
512	1	100	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
513	1	100	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
514	1	100	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
515	1	100	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
516	1	101	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
517	1	101	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
518	1	101	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
519	1	101	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
520	1	101	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
521	1	102	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
522	1	102	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
523	1	102	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
524	1	102	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
525	1	102	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
526	1	103	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
527	1	103	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
528	1	103	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
529	1	103	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
530	1	103	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
531	1	104	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
532	1	104	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
533	1	104	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
534	1	104	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
535	1	104	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
536	1	105	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
537	1	105	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
538	1	105	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
539	1	105	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
540	1	105	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
541	1	106	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
542	1	106	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
543	1	106	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
544	1	106	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
545	1	106	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
546	1	107	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
547	1	107	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
548	1	107	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
549	1	107	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
550	1	107	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
551	1	108	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
552	1	108	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
553	1	108	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
554	1	108	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
555	1	108	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
556	1	109	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
557	1	109	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
558	1	109	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
559	1	109	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
560	1	109	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
561	1	110	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
562	1	110	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
563	1	110	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
564	1	110	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
565	1	110	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
566	1	111	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
567	1	111	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
568	1	111	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
569	1	111	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
570	1	111	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
571	1	112	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
572	1	112	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
573	1	112	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
574	1	112	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
575	1	112	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
576	1	113	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
577	1	113	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
578	1	113	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
579	1	113	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
580	1	113	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
581	1	114	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
582	1	114	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
583	1	114	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
584	1	114	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
585	1	114	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
586	1	115	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
587	1	115	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
588	1	115	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
589	1	115	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
590	1	115	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
591	1	116	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
592	1	116	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
593	1	116	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
594	1	116	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
595	1	116	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
596	1	117	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
597	1	117	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
598	1	117	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
599	1	117	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
600	1	117	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
601	1	118	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
602	1	118	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
603	1	118	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
604	1	118	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
605	1	118	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
606	1	119	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
607	1	119	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
608	1	119	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
609	1	119	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
610	1	119	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
611	1	120	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
612	1	120	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
613	1	120	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
614	1	120	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
615	1	120	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
616	1	121	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
617	1	121	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
618	1	121	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
619	1	121	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
620	1	121	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
621	1	122	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
622	1	122	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
623	1	122	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
624	1	122	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
625	1	122	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
626	1	123	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
627	1	123	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
628	1	123	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
629	1	123	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
630	1	123	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
631	1	124	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
632	1	124	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
633	1	124	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
634	1	124	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
635	1	124	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
636	1	125	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
637	1	125	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
638	1	125	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
639	1	125	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
640	1	125	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
641	1	126	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
642	1	126	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
643	1	126	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
644	1	126	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
645	1	126	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
646	1	127	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
647	1	127	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
648	1	127	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
649	1	127	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
650	1	127	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
651	1	128	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
652	1	128	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
653	1	128	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
654	1	128	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
655	1	128	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
656	1	129	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
657	1	129	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
658	1	129	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
659	1	129	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
660	1	129	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
661	1	130	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
662	1	130	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
663	1	130	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
664	1	130	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
665	1	130	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
666	1	131	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
667	1	131	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
668	1	131	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
669	1	131	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
670	1	131	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
671	1	132	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
672	1	132	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
673	1	132	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
674	1	132	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
675	1	132	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
676	1	133	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
677	1	133	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
678	1	133	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
679	1	133	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
680	1	133	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
681	1	134	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
682	1	134	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
683	1	134	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
684	1	134	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
685	1	134	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
686	1	135	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
687	1	135	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
688	1	135	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
689	1	135	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
690	1	135	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
691	1	136	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
692	1	136	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
693	1	136	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
694	1	136	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
695	1	136	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
696	1	137	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
697	1	137	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
698	1	137	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
699	1	137	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
700	1	137	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
701	1	138	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
702	1	138	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
703	1	138	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
704	1	138	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
705	1	138	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
706	1	139	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
707	1	139	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
708	1	139	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
709	1	139	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
710	1	139	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
711	1	140	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
712	1	140	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
713	1	140	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
714	1	140	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
715	1	140	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
716	1	141	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
717	1	141	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
718	1	141	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
719	1	141	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
720	1	141	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
721	1	142	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
722	1	142	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
723	1	142	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
724	1	142	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
725	1	142	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
726	1	143	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
727	1	143	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
728	1	143	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
729	1	143	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
730	1	143	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
731	1	144	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
732	1	144	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
733	1	144	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
734	1	144	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
735	1	144	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
736	1	145	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
737	1	145	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
738	1	145	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
739	1	145	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
740	1	145	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
741	1	146	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
742	1	146	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
743	1	146	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
744	1	146	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
745	1	146	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
746	1	147	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
747	1	147	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
748	1	147	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
749	1	147	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
750	1	147	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
751	1	148	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
752	1	148	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
753	1	148	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
754	1	148	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
755	1	148	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
756	1	149	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
757	1	149	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
758	1	149	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
759	1	149	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
760	1	149	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
761	1	150	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
762	1	150	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
763	1	150	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
764	1	150	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
765	1	150	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
766	1	151	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
767	1	151	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
768	1	151	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
769	1	151	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
770	1	151	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
771	1	152	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
772	1	152	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
773	1	152	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
774	1	152	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
775	1	152	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
776	1	153	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
777	1	153	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
778	1	153	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
779	1	153	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
780	1	153	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
781	1	154	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
782	1	154	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
783	1	154	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
784	1	154	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
785	1	154	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
786	1	155	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
787	1	155	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
788	1	155	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
789	1	155	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
790	1	155	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
791	1	156	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
792	1	156	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
793	1	156	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
794	1	156	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
795	1	156	2026-04-06	late	\N	\N	2026-04-07 09:13:54.829465+00
796	1	157	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
797	1	157	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
798	1	157	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
799	1	157	2026-04-04	absent	\N	\N	2026-04-07 09:13:54.829465+00
800	1	157	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
801	1	158	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
802	1	158	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
803	1	158	2026-04-03	absent	\N	\N	2026-04-07 09:13:54.829465+00
804	1	158	2026-04-04	late	\N	\N	2026-04-07 09:13:54.829465+00
805	1	158	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
806	1	159	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
807	1	159	2026-04-02	absent	\N	\N	2026-04-07 09:13:54.829465+00
808	1	159	2026-04-03	late	\N	\N	2026-04-07 09:13:54.829465+00
809	1	159	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
810	1	159	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
811	1	160	2026-04-01	absent	\N	\N	2026-04-07 09:13:54.829465+00
812	1	160	2026-04-02	late	\N	\N	2026-04-07 09:13:54.829465+00
813	1	160	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
814	1	160	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
815	1	160	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
816	1	161	2026-04-01	late	\N	\N	2026-04-07 09:13:54.829465+00
817	1	161	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
818	1	161	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
819	1	161	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
820	1	161	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
821	1	162	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
822	1	162	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
823	1	162	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
824	1	162	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
825	1	162	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
826	1	163	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
827	1	163	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
828	1	163	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
829	1	163	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
830	1	163	2026-04-06	present	\N	\N	2026-04-07 09:13:54.829465+00
831	1	164	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
832	1	164	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
833	1	164	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
834	1	164	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
835	1	164	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
836	1	165	2026-04-01	present	\N	\N	2026-04-07 09:13:54.829465+00
837	1	165	2026-04-02	present	\N	\N	2026-04-07 09:13:54.829465+00
838	1	165	2026-04-03	present	\N	\N	2026-04-07 09:13:54.829465+00
839	1	165	2026-04-04	present	\N	\N	2026-04-07 09:13:54.829465+00
840	1	165	2026-04-06	absent	\N	\N	2026-04-07 09:13:54.829465+00
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, school_id, admin_id, actor, action, entity, entity_id, details, ip_address, created_at) FROM stdin;
1	1	1	admin:1	CREATE	staff	1	Created staff: Mr. John Doe	::1	2026-04-01 16:29:56.553317+00
2	1	1	admin:1	CREATE	academic_year	1	2026 Term 1	::1	2026-04-01 16:29:56.598107+00
3	1	1	admin:1	UPSERT	grade	1	\N	::1	2026-04-01 16:30:10.372645+00
4	1	1	admin:1	BULK_SMS	sms	\N	Sent to all: 0/8	::1	2026-04-01 16:30:12.187574+00
5	1	1	admin:1	UPDATE	staff	1	Updated staff: Mr. John Musa	::ffff:127.0.0.1	2026-04-03 05:22:13.392482+00
6	1	1	admin:1	CREATE	academic_year	2	2026 Term 2	::ffff:127.0.0.1	2026-04-03 12:21:19.168185+00
7	1	1	admin:1	CREATE	academic_year	3	2026 Term 3	::ffff:127.0.0.1	2026-04-03 12:21:25.725624+00
8	1	1	admin:1	UPSERT	grade	2	\N	::ffff:127.0.0.1	2026-04-03 12:22:14.067106+00
9	1	1	admin:1	UPSERT	grade	3	\N	::ffff:127.0.0.1	2026-04-03 12:23:26.66509+00
10	1	1	admin:1	UPSERT	grade	4	\N	::ffff:127.0.0.1	2026-04-03 12:23:52.864014+00
11	1	1	admin:1	UPSERT	grade	5	\N	::ffff:127.0.0.1	2026-04-03 12:30:07.110834+00
12	1	1	admin:1	UPSERT	grade	6	\N	::ffff:127.0.0.1	2026-04-03 12:30:30.675083+00
13	1	1	admin:1	CREATE	staff	2	Created staff: Malika Andrew	::ffff:127.0.0.1	2026-04-03 12:33:48.533129+00
14	1	1	admin:1	CREATE	staff	3	Created staff: Lisa	::ffff:127.0.0.1	2026-04-03 12:34:41.487091+00
15	1	1	admin:1	UPSERT	grade	7	\N	::ffff:127.0.0.1	2026-04-03 12:47:12.8842+00
16	1	1	admin:1	UPSERT	grade	8	\N	::ffff:127.0.0.1	2026-04-03 12:51:45.615962+00
17	1	1	admin:1	UPSERT	grade	9	\N	::ffff:127.0.0.1	2026-04-03 13:01:21.758652+00
18	1	1	admin:1	UPSERT	grade	10	\N	::ffff:127.0.0.1	2026-04-03 13:06:11.372642+00
19	1	1	admin:1	UPSERT	grade	11	\N	::ffff:127.0.0.1	2026-04-03 13:06:50.072948+00
20	1	1	admin:1	UPSERT	grade	12	\N	::ffff:127.0.0.1	2026-04-03 13:07:39.064866+00
21	1	1	admin:1	CREATE	staff	4	Created staff: Jane Wanjiku	127.0.0.1	2026-04-06 20:10:21.926173+00
22	1	1	admin:1	CREATE	staff	5	Created staff: Jane Wanjiku	127.0.0.1	2026-04-06 20:10:26.189128+00
23	1	1	admin:1	CREATE	staff	14	Created staff: Test Teacher	127.0.0.1	2026-04-06 21:52:27.379884+00
24	1	1	admin:1	CREATE	staff	15	Created staff: Grace Mwangi	127.0.0.1	2026-04-06 21:53:50.65648+00
25	1	1	admin:1	CREATE	staff	16	Created staff: Peter Ochieng	127.0.0.1	2026-04-06 21:54:08.932264+00
26	1	1	admin:1	DELETE	staff	14	Deleted staff: Test Teacher	127.0.0.1	2026-04-06 21:54:23.873289+00
27	1	1	admin:1	DELETE	staff	15	Deleted staff: Grace Mwangi	127.0.0.1	2026-04-06 21:54:23.960223+00
28	1	1	admin:1	DELETE	staff	16	Deleted staff: Peter Ochieng	127.0.0.1	2026-04-06 21:54:24.027333+00
\.


--
-- Data for Name: fee_structures; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.fee_structures (id, name, amount, due_date, description, created_at, school_id) FROM stdin;
1	Term 1 2026	15000.00	2026-04-30 00:00:00+00	First term fees for 2026 academic year	2026-04-01 14:56:07.223975+00	1
2	Term 1 2025	12000.00	2025-01-30 21:00:00+00	First term school fees 2025	2026-04-03 15:22:03.062534+00	1
3	Term 2 2025	12000.00	2025-05-29 21:00:00+00	Second term school fees 2025	2026-04-03 15:22:03.062534+00	1
4	Term 3 2025	10000.00	2025-09-29 21:00:00+00	Third term school fees 2025	2026-04-03 15:22:03.062534+00	1
5	Term 2 2026	15000.00	2026-08-30 21:00:00+00	Second term school fees 2026	2026-04-03 15:22:03.062534+00	1
6	Term 3 2026	15000.00	2026-11-27 21:00:00+00	Third term school fees 2026	2026-04-03 15:22:03.062534+00	1
\.


--
-- Data for Name: grades; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.grades (id, school_id, student_id, subject_id, academic_year_id, score, max_score, grade, remarks, created_at, updated_at) FROM stdin;
13	1	1	11	1	65.00	100.00	ME	Good effort in reading	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
14	1	1	12	1	70.00	100.00	ME	Needs to work on composition	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
15	1	1	13	1	58.00	100.00	ME	Solid arithmetic skills	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
16	1	1	14	1	62.00	100.00	ME	Curious and engaged	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
17	1	1	15	1	55.00	100.00	ME	Good participation	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
18	1	1	16	1	60.00	100.00	ME	Active in practicals	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
19	1	1	17	1	72.00	100.00	ME	Respectful and attentive	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
20	1	1	11	2	74.00	100.00	ME	Excellent comprehension improvement	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
21	1	1	12	2	78.00	100.00	EE	Outstanding oral work	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
22	1	1	13	2	69.00	100.00	ME	Algebra improving well	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
23	1	1	14	2	77.00	100.00	EE	Science project was excellent	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
24	1	1	15	2	65.00	100.00	ME	Good map reading skills	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
25	1	1	16	2	71.00	100.00	ME	Good crop experiment results	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
26	1	1	17	2	80.00	100.00	EE	Excellent spiritual grounding	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
27	1	1	11	3	82.00	100.00	EE	Outstanding performance	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
28	1	1	12	3	85.00	100.00	EE	Top in class for Kiswahili	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
29	1	1	13	3	79.00	100.00	EE	Mastered multiplication & division	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
30	1	1	14	3	88.00	100.00	EE	Exceptional science project	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
31	1	1	15	3	76.00	100.00	EE	Excellent geography knowledge	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
32	1	1	16	3	80.00	100.00	EE	Best farming journal in class	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
33	1	1	17	3	83.00	100.00	EE	Consistent excellence	2026-04-03 15:14:30.348793+00	2026-04-03 15:14:30.348793+00
34	1	2	11	1	42.00	100.00	AE	Needs more reading practice	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
35	1	2	12	1	38.00	100.00	AE	Struggles with sentence construction	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
36	1	2	13	1	35.00	100.00	AE	Needs extra support in fractions	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
37	1	2	14	1	48.00	100.00	AE	Interested but needs revision	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
38	1	2	15	1	40.00	100.00	AE	Improving slowly	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
39	1	2	16	1	45.00	100.00	AE	Good effort in practicals	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
40	1	2	17	1	52.00	100.00	ME	Participates well in discussions	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
41	1	2	11	2	55.00	100.00	ME	Significant reading improvement	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
42	1	2	12	2	51.00	100.00	ME	Better sentence structure this term	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
43	1	2	13	2	48.00	100.00	AE	Still working on fractions	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
44	1	2	14	2	58.00	100.00	ME	Science interest growing	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
45	1	2	15	2	53.00	100.00	ME	Map reading improved	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
46	1	2	16	2	57.00	100.00	ME	Consistent effort in garden work	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
47	1	2	17	2	60.00	100.00	ME	Good values and conduct	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
48	1	2	11	3	67.00	100.00	ME	Great improvement, keep it up	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
49	1	2	12	3	63.00	100.00	ME	Composition skills much better	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
50	1	2	13	3	59.00	100.00	ME	Fractions finally mastered	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
51	1	2	14	3	70.00	100.00	ME	Science quiz top scorer	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
52	1	2	15	3	65.00	100.00	ME	Excellent civic awareness	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
53	1	2	16	3	68.00	100.00	ME	Leadership in garden project	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
54	1	2	17	3	72.00	100.00	ME	Good spiritual growth shown	2026-04-03 15:14:30.355648+00	2026-04-03 15:14:30.355648+00
55	1	3	11	1	88.00	100.00	EE	Exceptional essay writing	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
56	1	3	12	1	84.00	100.00	EE	Excellent Kiswahili composition	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
57	1	3	13	1	91.00	100.00	EE	Best in class for mathematics	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
58	1	3	14	1	86.00	100.00	EE	Outstanding experiment design	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
59	1	3	15	1	79.00	100.00	EE	Strong understanding of civics	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
60	1	3	16	1	82.00	100.00	EE	Excellent agriculture project	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
61	1	3	17	1	77.00	100.00	EE	Model student in conduct	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
62	1	3	11	2	90.00	100.00	EE	Consistently top performer	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
63	1	3	12	2	87.00	100.00	EE	Excellent Kiswahili storytelling	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
64	1	3	13	2	94.00	100.00	EE	Perfect scores in algebra section	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
65	1	3	14	2	89.00	100.00	EE	Science fair winner	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
66	1	3	15	2	83.00	100.00	EE	Superb social studies report	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
67	1	3	16	2	85.00	100.00	EE	Innovative farming techniques applied	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
68	1	3	17	2	80.00	100.00	EE	Excellent moral values	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
69	1	3	11	3	93.00	100.00	EE	Outstanding year-end performance	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
70	1	3	12	3	89.00	100.00	EE	Top Kiswahili in grade	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
71	1	3	13	3	97.00	100.00	EE	Flawless mathematics	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
72	1	3	14	3	92.00	100.00	EE	Best science portfolio	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
73	1	3	15	3	88.00	100.00	EE	Brilliant social analysis	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
74	1	3	16	3	87.00	100.00	EE	Perfect agricultural diary	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
75	1	3	17	3	84.00	100.00	EE	Exemplary conduct all year	2026-04-03 15:14:30.359701+00	2026-04-03 15:14:30.359701+00
76	1	4	11	1	70.00	100.00	ME	Good reading comprehension	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
77	1	4	12	1	65.00	100.00	ME	Spoken Kiswahili is strong	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
78	1	4	13	1	52.00	100.00	ME	Algebra needs more practice	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
79	1	4	14	1	67.00	100.00	ME	Science experiments done well	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
80	1	4	15	1	60.00	100.00	ME	Solid social studies performance	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
81	1	4	16	1	58.00	100.00	ME	Interested in plants and soil	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
82	1	4	17	1	75.00	100.00	ME	Active in CRE discussions	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
83	1	4	18	1	90.00	100.00	EE	Natural talent in creative arts	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
84	1	4	11	2	72.00	100.00	ME	Comprehension improving	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
85	1	4	12	2	68.00	100.00	ME	Good oral composition	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
86	1	4	13	2	56.00	100.00	ME	Algebra progress is evident	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
87	1	4	14	2	71.00	100.00	ME	Science project well done	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
88	1	4	15	2	64.00	100.00	ME	Good analysis skills	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
89	1	4	16	2	62.00	100.00	ME	Practical skills good	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
90	1	4	17	2	78.00	100.00	EE	Excellent RE essay	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
91	1	4	18	2	93.00	100.00	EE	Exceptional art portfolio	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
92	1	4	11	3	78.00	100.00	EE	Excellent year-end composition	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
93	1	4	12	3	73.00	100.00	ME	Very good swahili prose	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
94	1	4	13	3	64.00	100.00	ME	Mathematics improved significantly	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
95	1	4	14	3	77.00	100.00	EE	Science theory mastered	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
96	1	4	15	3	69.00	100.00	ME	Good knowledge of community	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
97	1	4	16	3	67.00	100.00	ME	Excellent practical sessions	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
98	1	4	17	3	82.00	100.00	EE	Outstanding religious studies	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
99	1	4	18	3	95.00	100.00	EE	Award-winning art project	2026-04-03 15:14:30.461564+00	2026-04-03 15:14:30.461564+00
100	1	5	11	1	75.00	100.00	ME	Excellent narrative writing	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
101	1	5	12	1	73.00	100.00	ME	Good grammar and vocabulary	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
102	1	5	13	1	78.00	100.00	EE	Strong in problem solving	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
103	1	5	14	1	71.00	100.00	ME	Well-organised science notes	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
104	1	5	15	1	68.00	100.00	ME	Good historical knowledge	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
105	1	5	16	1	74.00	100.00	ME	Excellent field work	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
106	1	5	17	1	70.00	100.00	ME	Thoughtful reflection	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
107	1	5	11	2	60.00	100.00	ME	Recovering from illness, still good	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
108	1	5	12	2	58.00	100.00	ME	Slightly below usual standard	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
109	1	5	13	2	63.00	100.00	ME	Some concepts need revisiting	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
110	1	5	14	2	55.00	100.00	ME	Missed a practical session	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
111	1	5	15	2	57.00	100.00	ME	Consistent despite challenges	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
112	1	5	16	2	61.00	100.00	ME	Good catch-up effort	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
113	1	5	17	2	65.00	100.00	ME	Spiritual commitment maintained	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
114	1	5	11	3	84.00	100.00	EE	Fully recovered, excellent writing	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
115	1	5	12	3	80.00	100.00	EE	Top Kiswahili composition	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
116	1	5	13	3	87.00	100.00	EE	Mastered all Grade 6 concepts	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
117	1	5	14	3	83.00	100.00	EE	Outstanding science investigation	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
118	1	5	15	3	79.00	100.00	EE	Excellent civic project	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
119	1	5	16	3	82.00	100.00	EE	Best farmer journal in class	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
120	1	5	17	3	77.00	100.00	EE	Outstanding spiritual leadership	2026-04-03 15:14:30.466282+00	2026-04-03 15:14:30.466282+00
121	1	6	11	1	68.00	100.00	ME	Good comprehension skills	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
122	1	6	12	1	64.00	100.00	ME	Spoken Kiswahili fluent	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
123	1	6	13	1	61.00	100.00	ME	Algebra and fractions solid	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
124	1	6	14	1	66.00	100.00	ME	Science practicals well done	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
125	1	6	15	1	63.00	100.00	ME	Good participation in class	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
126	1	6	16	1	69.00	100.00	ME	Excellent plot management	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
127	1	6	17	1	71.00	100.00	ME	Thoughtful reflections	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
128	1	6	19	1	76.00	100.00	EE	Excellent physical fitness	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
129	1	6	11	2	73.00	100.00	ME	Reading speed improved greatly	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
130	1	6	12	2	70.00	100.00	ME	Excellent storytelling skills	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
131	1	6	13	2	68.00	100.00	ME	All formulas memorised	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
132	1	6	14	2	75.00	100.00	ME	Science experiment excellent	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
133	1	6	15	2	69.00	100.00	ME	Knowledgeable about counties	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
134	1	6	16	2	74.00	100.00	ME	Farm project completed excellently	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
135	1	6	17	2	76.00	100.00	EE	Active in RE debates	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
136	1	6	19	2	80.00	100.00	EE	Top in sports day	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
137	1	6	11	3	80.00	100.00	EE	Outstanding year-end essay	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
138	1	6	12	3	78.00	100.00	EE	Excellent swahili novel study	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
139	1	6	13	3	76.00	100.00	EE	Mathematics achievement level reached	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
140	1	6	14	3	82.00	100.00	EE	Science project highly commended	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
141	1	6	15	3	77.00	100.00	EE	Excellent social analysis	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
142	1	6	16	3	80.00	100.00	EE	Inspirational farm report	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
143	1	6	17	3	83.00	100.00	EE	Spiritual exemplar for the class	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
144	1	6	19	3	85.00	100.00	EE	Sports captain, outstanding PE	2026-04-03 15:14:30.47156+00	2026-04-03 15:14:30.47156+00
145	1	7	4	1	82.00	100.00	EE	Reads well above grade level	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
146	1	7	5	1	78.00	100.00	EE	Excellent spoken Kiswahili	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
147	1	7	6	1	85.00	100.00	EE	Loves numbers, very fast	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
148	1	7	7	1	77.00	100.00	EE	Great awareness of environment	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
149	1	7	8	1	80.00	100.00	EE	Always clean and tidy	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
150	1	7	9	1	83.00	100.00	EE	Memorises Bible verses easily	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
151	1	7	10	1	88.00	100.00	EE	Very energetic and creative	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
152	1	7	4	2	86.00	100.00	EE	Story-writing is exceptional	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
153	1	7	5	2	80.00	100.00	EE	Kiswahili songs memorised perfectly	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
154	1	7	6	2	89.00	100.00	EE	Mental arithmetic champion	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
155	1	7	7	2	81.00	100.00	EE	Excellent nature study journal	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
156	1	7	8	2	84.00	100.00	EE	Great hygiene champion in class	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
157	1	7	9	2	87.00	100.00	EE	Outstanding memory and application	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
158	1	7	10	2	91.00	100.00	EE	Drama lead role, excellent	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
159	1	7	4	3	90.00	100.00	EE	Best reader in grade	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
160	1	7	5	3	85.00	100.00	EE	Fluent storyteller in Kiswahili	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
161	1	7	6	3	93.00	100.00	EE	Top mathematics scores	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
162	1	7	7	3	84.00	100.00	EE	Excellent environment project	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
163	1	7	8	3	88.00	100.00	EE	Hygiene ambassador	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
164	1	7	9	3	89.00	100.00	EE	Perfect religious activities score	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
165	1	7	10	3	94.00	100.00	EE	Best performance in dance festival	2026-04-03 15:14:30.476522+00	2026-04-03 15:14:30.476522+00
166	1	8	4	1	45.00	100.00	AE	Decoding skills developing slowly	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
167	1	8	5	1	40.00	100.00	AE	Needs practice with Kiswahili letters	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
168	1	8	6	1	38.00	100.00	AE	Counting concepts still forming	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
169	1	8	7	1	50.00	100.00	ME	Good observation of nature	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
170	1	8	8	1	55.00	100.00	ME	Excellent hygiene at school	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
171	1	8	9	1	48.00	100.00	AE	Needs more support in memory work	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
172	1	8	10	1	62.00	100.00	ME	Very active, loves movement	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
173	1	8	4	2	54.00	100.00	ME	Letter recognition much better	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
174	1	8	5	2	51.00	100.00	ME	Kiswahili sounds improving	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
175	1	8	6	2	49.00	100.00	AE	Number bonds still forming	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
176	1	8	7	2	58.00	100.00	ME	Enjoys nature walks, good notes	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
177	1	8	8	2	63.00	100.00	ME	Hygiene leader of the week twice	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
178	1	8	9	2	56.00	100.00	ME	Better engagement in RE activities	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
179	1	8	10	2	70.00	100.00	ME	Energetic performance in PE	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
180	1	8	4	3	62.00	100.00	ME	Word reading fluency developed	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
181	1	8	5	3	60.00	100.00	ME	Kiswahili simple sentences mastered	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
182	1	8	6	3	58.00	100.00	ME	Number work is much improved	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
183	1	8	7	3	65.00	100.00	ME	Good environmental awareness	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
184	1	8	8	3	68.00	100.00	ME	Excellent personal health habits	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
185	1	8	9	3	62.00	100.00	ME	Participates actively in RE	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
186	1	8	10	3	75.00	100.00	ME	PE performance excellent, love sport	2026-04-03 15:14:30.481187+00	2026-04-03 15:14:30.481187+00
196	1	1	4	4	60.00	100.00	ME	Good phonics progress	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
197	1	1	5	4	55.00	100.00	ME	Learning Kiswahili songs well	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
198	1	1	6	4	52.00	100.00	ME	Number work developing	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
199	1	1	7	4	58.00	100.00	ME	Curious about the environment	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
200	1	1	8	4	63.00	100.00	ME	Good hygiene habits	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
201	1	1	9	4	65.00	100.00	ME	Participates in RE activities	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
202	1	1	10	4	70.00	100.00	ME	Very active in movement sessions	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
203	1	1	4	5	67.00	100.00	ME	Reading fluency improving well	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
204	1	1	5	5	62.00	100.00	ME	Kiswahili letter recognition strong	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
205	1	1	6	5	60.00	100.00	ME	Addition and subtraction solid	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
206	1	1	7	5	65.00	100.00	ME	Good nature journal entries	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
207	1	1	8	5	68.00	100.00	ME	Hygiene habits very good	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
208	1	1	9	5	70.00	100.00	ME	Active in RE storytelling	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
209	1	1	10	5	75.00	100.00	ME	Creative in dance sessions	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
210	1	1	4	6	74.00	100.00	ME	Reading well above average	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
211	1	1	5	6	70.00	100.00	ME	Strong Kiswahili oral skills	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
212	1	1	6	6	68.00	100.00	ME	Mastered Grade 3 number concepts	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
213	1	1	7	6	72.00	100.00	ME	Excellent environmental awareness	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
214	1	1	8	6	75.00	100.00	ME	Excellent personal health project	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
215	1	1	9	6	77.00	100.00	EE	Outstanding RE end-of-year test	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
216	1	1	10	6	80.00	100.00	EE	Dance festival star performer	2026-04-03 15:18:27.902957+00	2026-04-03 15:18:27.902957+00
217	1	2	4	4	30.00	100.00	AE	Struggling with basic phonics	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
218	1	2	5	4	28.00	100.00	AE	Letter sounds not yet mastered	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
219	1	2	6	4	25.00	100.00	AE	Counting to 20 still challenging	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
220	1	2	7	4	38.00	100.00	AE	Limited nature vocabulary	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
221	1	2	8	4	45.00	100.00	AE	Good personal hygiene observed	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
222	1	2	9	4	42.00	100.00	AE	Quiet in RE activities	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
223	1	2	10	4	55.00	100.00	ME	Enjoys movement and dance	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
224	1	2	4	5	38.00	100.00	AE	Phonics slowly improving with support	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
225	1	2	5	5	35.00	100.00	AE	Still forming Kiswahili sounds	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
226	1	2	6	5	31.00	100.00	AE	Number bonds developing	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
227	1	2	7	5	44.00	100.00	AE	Getting better at nature observation	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
228	1	2	8	5	50.00	100.00	ME	Hygiene much improved this term	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
229	1	2	9	5	47.00	100.00	AE	More vocal in RE class now	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
230	1	2	10	5	60.00	100.00	ME	Enthusiastic in creative activities	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
231	1	2	4	6	46.00	100.00	AE	Reading CVC words now confidently	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
232	1	2	5	6	43.00	100.00	AE	Simple Kiswahili sentences forming	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
233	1	2	6	6	39.00	100.00	AE	Number work slowly solidifying	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
234	1	2	7	6	52.00	100.00	ME	Improved environmental knowledge	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
235	1	2	8	6	55.00	100.00	ME	Good hygiene habits maintained	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
236	1	2	9	6	50.00	100.00	ME	Better participation in RE	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
237	1	2	10	6	65.00	100.00	ME	Loves creative arts, good progress	2026-04-03 15:18:27.918962+00	2026-04-03 15:18:27.918962+00
238	1	3	11	4	80.00	100.00	EE	Excellent reading comprehension	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
239	1	3	12	4	76.00	100.00	EE	Strong Kiswahili skills	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
240	1	3	13	4	85.00	100.00	EE	Outstanding mathematics ability	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
241	1	3	14	4	79.00	100.00	EE	Science enthusiast	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
242	1	3	15	4	74.00	100.00	ME	Great social studies knowledge	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
243	1	3	16	4	77.00	100.00	EE	Agriculture practicals excellent	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
244	1	3	17	4	72.00	100.00	ME	Good religious values	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
245	1	3	11	5	83.00	100.00	EE	Top in class for English	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
246	1	3	12	5	79.00	100.00	EE	Excellent Kiswahili oral test	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
247	1	3	13	5	88.00	100.00	EE	Mathematics competition winner	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
248	1	3	14	5	82.00	100.00	EE	Science fair 2nd place	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
249	1	3	15	5	77.00	100.00	EE	Excellent history essay	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
250	1	3	16	5	80.00	100.00	EE	Best farm journal in class	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
251	1	3	17	5	75.00	100.00	ME	Active in RE discussions	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
252	1	3	11	6	87.00	100.00	EE	Outstanding year-end essay	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
253	1	3	12	6	83.00	100.00	EE	Kiswahili top scorer in grade	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
254	1	3	13	6	91.00	100.00	EE	Perfect math end-of-year score	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
255	1	3	14	6	86.00	100.00	EE	Best science project in grade	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
256	1	3	15	6	80.00	100.00	EE	Excellent civics knowledge	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
257	1	3	16	6	83.00	100.00	EE	Outstanding agricultural report	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
258	1	3	17	6	78.00	100.00	EE	Thoughtful and reflective learner	2026-04-03 15:18:27.925768+00	2026-04-03 15:18:27.925768+00
259	1	4	11	4	62.00	100.00	ME	Good comprehension skills	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
260	1	4	12	4	58.00	100.00	ME	Kiswahili oral work good	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
261	1	4	13	4	45.00	100.00	AE	Fractions need more work	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
262	1	4	14	4	60.00	100.00	ME	Science lab work engaged	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
263	1	4	15	4	55.00	100.00	ME	Solid social studies base	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
264	1	4	16	4	52.00	100.00	ME	Good effort in planting activities	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
265	1	4	17	4	68.00	100.00	ME	Active in RE lessons	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
266	1	4	18	4	85.00	100.00	EE	Exceptional natural art talent	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
267	1	4	11	5	65.00	100.00	ME	Reading comprehension growing	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
268	1	4	12	5	62.00	100.00	ME	Kiswahili grammar improving	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
269	1	4	13	5	50.00	100.00	ME	Algebra concepts now understood	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
270	1	4	14	5	63.00	100.00	ME	Science project well done	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
271	1	4	15	5	58.00	100.00	ME	Social studies analysis good	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
272	1	4	16	5	56.00	100.00	ME	Practical skills developing	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
273	1	4	17	5	71.00	100.00	ME	RE essay well argued	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
274	1	4	18	5	89.00	100.00	EE	Art project highly commended	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
275	1	4	11	6	70.00	100.00	ME	Year-end comprehension excellent	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
276	1	4	12	6	66.00	100.00	ME	Oral Kiswahili strong	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
277	1	4	13	6	54.00	100.00	ME	Most algebra topics mastered	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
278	1	4	14	6	68.00	100.00	ME	Good science exam result	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
279	1	4	15	6	62.00	100.00	ME	Excellent community study project	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
280	1	4	16	6	60.00	100.00	ME	Agriculture final exam good	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
281	1	4	17	6	73.00	100.00	ME	Strong RE end-of-year	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
282	1	4	18	6	92.00	100.00	EE	Grade 4 best art award	2026-04-03 15:18:27.929778+00	2026-04-03 15:18:27.929778+00
283	1	5	11	4	68.00	100.00	ME	Good narrative writing skills	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
284	1	5	12	4	65.00	100.00	ME	Kiswahili grammar solid	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
285	1	5	13	4	70.00	100.00	ME	Strong algebra foundation	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
286	1	5	14	4	64.00	100.00	ME	Well-organised science notes	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
287	1	5	15	4	62.00	100.00	ME	Good map reading skills	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
288	1	5	16	4	67.00	100.00	ME	Excellent field work attendance	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
289	1	5	17	4	63.00	100.00	ME	Thoughtful and reflective in RE	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
290	1	5	11	5	71.00	100.00	ME	Essay writing greatly improved	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
291	1	5	12	5	69.00	100.00	ME	Good Kiswahili composition	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
292	1	5	13	5	74.00	100.00	ME	Close to EE in mathematics	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
293	1	5	14	5	67.00	100.00	ME	Science experiment conducted well	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
294	1	5	15	5	65.00	100.00	ME	Historical analysis good	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
295	1	5	16	5	70.00	100.00	ME	Excellent crop observation diary	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
296	1	5	17	5	67.00	100.00	ME	Good spiritual reflection essay	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
297	1	5	11	6	75.00	100.00	ME	Excellent year-end story writing	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
298	1	5	12	6	72.00	100.00	ME	Kiswahili vocabulary strong	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
299	1	5	13	6	77.00	100.00	EE	First EE in maths — excellent!	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
300	1	5	14	6	71.00	100.00	ME	Great science investigation report	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
301	1	5	15	6	68.00	100.00	ME	Solid social studies final exam	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
302	1	5	16	6	73.00	100.00	ME	Outstanding practical farming	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
303	1	5	17	6	69.00	100.00	ME	Good personal values demonstrated	2026-04-03 15:18:27.934669+00	2026-04-03 15:18:27.934669+00
304	1	6	11	4	60.00	100.00	ME	Good English comprehension	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
305	1	6	12	4	57.00	100.00	ME	Kiswahili spoken language strong	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
306	1	6	13	4	54.00	100.00	ME	Fractions and decimals solid	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
307	1	6	14	4	58.00	100.00	ME	Science activities engaged	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
308	1	6	15	4	55.00	100.00	ME	Good knowledge of Kenyan counties	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
309	1	6	16	4	62.00	100.00	ME	Excellent practical farming skills	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
310	1	6	17	4	64.00	100.00	ME	Good moral reasoning in RE	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
311	1	6	19	4	70.00	100.00	ME	Excellent sports participation	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
312	1	6	11	5	64.00	100.00	ME	Reading comprehension improving	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
313	1	6	12	5	61.00	100.00	ME	Composition skills better	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
314	1	6	13	5	58.00	100.00	ME	Algebra formulae well memorised	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
315	1	6	14	5	63.00	100.00	ME	Science experiment done neatly	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
316	1	6	15	5	60.00	100.00	ME	Social studies project presented	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
317	1	6	16	5	66.00	100.00	ME	Farm practical marks excellent	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
318	1	6	17	5	68.00	100.00	ME	RE values essay well written	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
319	1	6	19	5	74.00	100.00	ME	Athletics county qualifier	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
320	1	6	11	6	69.00	100.00	ME	Year-end English exam excellent	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
321	1	6	12	6	65.00	100.00	ME	Oral Kiswahili impressive	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
322	1	6	13	6	63.00	100.00	ME	Consistent mathematics performance	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
323	1	6	14	6	68.00	100.00	ME	Science portfolio well compiled	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
324	1	6	15	6	65.00	100.00	ME	Excellent understanding of civics	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
325	1	6	16	6	71.00	100.00	ME	Best agriculture journal in class	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
326	1	6	17	6	73.00	100.00	ME	Excellent moral reasoning	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
327	1	6	19	6	77.00	100.00	EE	Sports team captain, outstanding	2026-04-03 15:18:27.939627+00	2026-04-03 15:18:27.939627+00
328	1	7	4	4	75.00	100.00	ME	Reading above grade level	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
329	1	7	5	4	70.00	100.00	ME	Very strong Kiswahili foundation	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
330	1	7	6	4	78.00	100.00	EE	Excellent number sense	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
331	1	7	7	4	72.00	100.00	ME	Great environmental curiosity	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
332	1	7	8	4	74.00	100.00	ME	Excellent hygiene habits	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
333	1	7	9	4	76.00	100.00	EE	Memorises Bible verses perfectly	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
334	1	7	10	4	82.00	100.00	EE	Natural performer, loves movement	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
335	1	7	4	5	79.00	100.00	EE	Story reading skills excellent	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
336	1	7	5	5	74.00	100.00	ME	Kiswahili song recitation superb	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
337	1	7	6	5	83.00	100.00	EE	Mental arithmetic champion	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
338	1	7	7	5	76.00	100.00	EE	Excellent nature journal	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
339	1	7	8	5	78.00	100.00	EE	Hygiene badge winner	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
340	1	7	9	5	80.00	100.00	EE	Outstanding memory verse recitation	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
341	1	7	10	5	87.00	100.00	EE	Star performer in school concert	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
342	1	7	4	6	84.00	100.00	EE	Top reader in the class	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
343	1	7	5	6	78.00	100.00	EE	Kiswahili story composition excellent	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
344	1	7	6	6	88.00	100.00	EE	Mathematics end-of-year top score	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
345	1	7	7	6	80.00	100.00	EE	Environmental project excellent	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
346	1	7	8	6	82.00	100.00	EE	Hygiene and nutrition test top	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
347	1	7	9	6	85.00	100.00	EE	Outstanding religious activities	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
348	1	7	10	6	91.00	100.00	EE	Festival dance lead — excellent	2026-04-03 15:18:27.944051+00	2026-04-03 15:18:27.944051+00
349	1	8	4	4	22.00	100.00	BE	Phonemic awareness not yet formed	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
350	1	8	5	4	20.00	100.00	BE	Letters not yet identified consistently	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
351	1	8	6	4	18.00	100.00	BE	Counting concepts still emerging	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
352	1	8	7	4	30.00	100.00	AE	Enjoys nature walks at least	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
353	1	8	8	4	38.00	100.00	AE	Good personal hygiene observed	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
354	1	8	9	4	28.00	100.00	AE	Quiet in RE but listens well	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
355	1	8	10	4	50.00	100.00	ME	Very energetic in movement sessions	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
356	1	8	4	5	29.00	100.00	AE	Letter sounds forming with support	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
357	1	8	5	5	26.00	100.00	AE	Beginning to recognise Kiswahili letters	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
358	1	8	6	5	24.00	100.00	BE	Still forming 1-to-1 correspondence	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
359	1	8	7	5	36.00	100.00	AE	Improved observation skills	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
360	1	8	8	5	44.00	100.00	AE	Good hygiene improvements noted	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
361	1	8	9	5	33.00	100.00	AE	More engaged in RE stories	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
362	1	8	10	5	55.00	100.00	ME	Loves creative dance, very active	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
363	1	8	4	6	36.00	100.00	AE	Simple words being decoded now	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
364	1	8	5	6	32.00	100.00	AE	Kiswahili letter identification better	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
365	1	8	6	6	30.00	100.00	AE	Counting to 20 with support	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
366	1	8	7	6	42.00	100.00	AE	Beginning to describe environment	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
367	1	8	8	6	48.00	100.00	AE	Hygiene habits improving well	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
368	1	8	9	6	40.00	100.00	AE	Participates more in RE activities	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
369	1	8	10	6	62.00	100.00	ME	Loves physical activity, great PE	2026-04-03 15:18:27.948281+00	2026-04-03 15:18:27.948281+00
379	1	9	34	4	70.00	100.00	ME	Good analytical writing skills	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
380	1	9	35	4	66.00	100.00	ME	Kiswahili comprehension strong	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
381	1	9	36	4	68.00	100.00	ME	Algebra and trigonometry solid	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
382	1	9	38	4	72.00	100.00	ME	Physics mechanics well understood	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
383	1	9	39	4	65.00	100.00	ME	Chemistry reactions good effort	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
384	1	9	40	4	69.00	100.00	ME	Biology practical skills evident	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
385	1	9	34	5	74.00	100.00	ME	Essay structure greatly improved	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
386	1	9	35	5	70.00	100.00	ME	Oral Kiswahili impressive	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
387	1	9	36	5	74.00	100.00	ME	Close to EE in maths	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
388	1	9	38	5	77.00	100.00	EE	Physics electricity mastered	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
389	1	9	39	5	69.00	100.00	ME	Chemistry equations well done	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
390	1	9	40	5	73.00	100.00	ME	Biology notes exemplary	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
391	1	9	34	6	78.00	100.00	EE	Outstanding year-end literature essay	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
392	1	9	35	6	74.00	100.00	ME	Top Kiswahili oral in stream	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
393	1	9	36	6	77.00	100.00	EE	First EE in mathematics — great!	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
394	1	9	38	6	80.00	100.00	EE	Physics top scorer in stream	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
395	1	9	39	6	74.00	100.00	ME	Chemistry end-of-year very good	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
396	1	9	40	6	77.00	100.00	EE	Biology dissection report excellent	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
397	1	9	34	1	81.00	100.00	EE	Outstanding comprehension and analysis	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
398	1	9	35	1	79.00	100.00	EE	Kiswahili poetry recitation top	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
399	1	9	36	1	83.00	100.00	EE	Advanced algebra mastered	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
400	1	9	38	1	85.00	100.00	EE	Physics waves — exceptional	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
401	1	9	39	1	78.00	100.00	EE	Chemistry bonds excellent	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
402	1	9	40	1	80.00	100.00	EE	Biology genetics very strong	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
403	1	9	34	2	85.00	100.00	EE	Literary analysis outstanding	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
404	1	9	35	2	81.00	100.00	EE	Excellent Kiswahili novel study	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
405	1	9	36	2	87.00	100.00	EE	Mathematics competition finalist	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
406	1	9	38	2	88.00	100.00	EE	Physics project — county 1st place	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
407	1	9	39	2	82.00	100.00	EE	Chemistry practical highest score	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
408	1	9	40	2	84.00	100.00	EE	Biology research project excellent	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
409	1	9	34	3	87.00	100.00	EE	Top English student in form	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
410	1	9	35	3	83.00	100.00	EE	Excellent Kiswahili all round	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
411	1	9	36	3	89.00	100.00	EE	Outstanding mathematics all year	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
412	1	9	38	3	91.00	100.00	EE	Physics top of the school	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
413	1	9	39	3	86.00	100.00	EE	Chemistry flawless end-of-year	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
414	1	9	40	3	88.00	100.00	EE	Biology — best portfolio in school	2026-04-03 15:29:23.623527+00	2026-04-03 15:29:23.623527+00
415	1	10	34	4	85.00	100.00	EE	Exceptional critical reading skills	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
416	1	10	35	4	80.00	100.00	EE	Kiswahili composition outstanding	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
417	1	10	36	4	90.00	100.00	EE	Mathematics — best in school	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
418	1	10	38	4	88.00	100.00	EE	Physics mastery evident at Grade 11	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
419	1	10	39	4	84.00	100.00	EE	Chemistry — nuanced understanding	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
420	1	10	40	4	82.00	100.00	EE	Biology — detailed lab reports	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
421	1	10	34	5	87.00	100.00	EE	Excellent creative writing piece	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
422	1	10	35	5	83.00	100.00	EE	Oral Kiswahili — class exemplar	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
423	1	10	36	5	93.00	100.00	EE	Perfect algebra and calculus scores	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
424	1	10	38	5	90.00	100.00	EE	Physics project — regional winner	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
425	1	10	39	5	86.00	100.00	EE	Chemistry lab top performer	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
426	1	10	40	5	85.00	100.00	EE	Biology — best in year	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
427	1	10	34	6	89.00	100.00	EE	Year-end English exam flawless	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
428	1	10	35	6	85.00	100.00	EE	Top Kiswahili in school	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
429	1	10	36	6	95.00	100.00	EE	Mathematics — near perfect	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
430	1	10	38	6	92.00	100.00	EE	Physics — county competition 2nd	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
431	1	10	39	6	88.00	100.00	EE	Chemistry all-round excellence	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
432	1	10	40	6	87.00	100.00	EE	Biology research highest in school	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
433	1	10	34	1	90.00	100.00	EE	Outstanding Grade 12 opening essay	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
434	1	10	35	1	87.00	100.00	EE	Kiswahili literature mastered	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
435	1	10	36	1	96.00	100.00	EE	Calculus and statistics excellent	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
436	1	10	38	1	93.00	100.00	EE	Physics electricity and magnetism top	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
437	1	10	39	1	89.00	100.00	EE	Chemistry organic section perfect	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
438	1	10	40	1	88.00	100.00	EE	Biology genetics and ecology excellent	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
439	1	10	34	2	91.00	100.00	EE	English debate team captain	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
440	1	10	35	2	88.00	100.00	EE	Kiswahili — school publication author	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
441	1	10	36	2	97.00	100.00	EE	Mathematics olympiad national finalist	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
442	1	10	38	2	94.00	100.00	EE	Physics — national science fair winner	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
443	1	10	39	2	91.00	100.00	EE	Chemistry — remarkable practical scores	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
444	1	10	40	2	90.00	100.00	EE	Biology — research published in journal	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
445	1	10	34	3	93.00	100.00	EE	Top English student in school history	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
446	1	10	35	3	90.00	100.00	EE	Kiswahili — poetry award winner	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
447	1	10	36	3	98.00	100.00	EE	Mathematics — school record broken	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
448	1	10	38	3	95.00	100.00	EE	Physics — best in county	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
449	1	10	39	3	92.00	100.00	EE	Chemistry — grade 12 excellence award	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
450	1	10	40	3	91.00	100.00	EE	Biology — outstanding portfolio	2026-04-03 15:29:23.640721+00	2026-04-03 15:29:23.640721+00
451	1	11	34	4	58.00	100.00	ME	English comprehension is growing	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
452	1	11	35	4	55.00	100.00	ME	Kiswahili spoken very well	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
453	1	11	36	4	48.00	100.00	AE	Mathematics needs more support	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
454	1	11	43	4	65.00	100.00	ME	History essays show good thinking	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
455	1	11	44	4	61.00	100.00	ME	Geography map skills solid	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
456	1	11	45	4	57.00	100.00	ME	Business studies concepts grasped	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
457	1	11	34	5	63.00	100.00	ME	Reading comprehension improved	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
458	1	11	35	5	59.00	100.00	ME	Kiswahili grammar better this term	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
459	1	11	36	5	53.00	100.00	ME	Mathematics — fractions now clear	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
460	1	11	43	5	70.00	100.00	ME	History project well researched	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
461	1	11	44	5	66.00	100.00	ME	Geography fieldwork good	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
462	1	11	45	5	62.00	100.00	ME	Business case study excellent	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
463	1	11	34	6	67.00	100.00	ME	Year-end essay very well structured	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
464	1	11	35	6	63.00	100.00	ME	Kiswahili literature improving	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
465	1	11	36	6	58.00	100.00	ME	Mathematics exam — notable progress	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
466	1	11	43	6	74.00	100.00	ME	History final paper commended	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
467	1	11	44	6	70.00	100.00	ME	Geography analysis very good	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
468	1	11	45	6	67.00	100.00	ME	Business studies project excellent	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
469	1	11	34	1	72.00	100.00	ME	Good English analytical writing	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
470	1	11	35	1	67.00	100.00	ME	Oral Kiswahili very confident	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
471	1	11	36	1	63.00	100.00	ME	Algebra and statistics improving	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
472	1	11	43	1	78.00	100.00	EE	History — outstanding essay on Kenya	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
473	1	11	44	1	74.00	100.00	ME	Geography climate study excellent	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
474	1	11	45	1	70.00	100.00	ME	Business plan project well done	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
475	1	11	34	2	76.00	100.00	EE	First EE in English — great effort!	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
476	1	11	35	2	72.00	100.00	ME	Kiswahili composition improved greatly	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
477	1	11	36	2	67.00	100.00	ME	Mathematics confidence growing	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
478	1	11	43	2	82.00	100.00	EE	History — class discussion leader	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
479	1	11	44	2	77.00	100.00	EE	Geography field report outstanding	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
480	1	11	45	2	74.00	100.00	ME	Business entrepreneurship project good	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
481	1	11	34	3	79.00	100.00	EE	Excellent year-end performance	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
482	1	11	35	3	75.00	100.00	ME	Kiswahili top 3 in stream	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
483	1	11	36	3	71.00	100.00	ME	Mathematics best score yet	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
484	1	11	43	3	85.00	100.00	EE	History — best essay in school	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
485	1	11	44	3	80.00	100.00	EE	Geography — distinction achieved	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
486	1	11	45	3	78.00	100.00	EE	Business — school enterprise winner	2026-04-03 15:29:23.646019+00	2026-04-03 15:29:23.646019+00
487	1	12	4	1	42.00	100.00	AE	Literacy Activities — learning letter sounds well	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
488	1	12	5	1	40.00	100.00	AE	Kiswahili Activities — identifying common words	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
489	1	12	6	1	38.00	100.00	AE	Mathematical Activities — counting to 20 achieved	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
490	1	12	7	1	48.00	100.00	AE	Environmental Activities — curious and engaged	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
491	1	12	8	1	50.00	100.00	ME	Hygiene & Nutrition — good personal hygiene habits	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
492	1	12	9	1	55.00	100.00	ME	Religious Education — participates well in class	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
493	1	12	10	1	58.00	100.00	ME	Movement & Creative Activities — very enthusiastic	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
494	1	12	4	2	53.00	100.00	ME	Literacy — reading simple sentences now	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
495	1	12	5	2	50.00	100.00	ME	Kiswahili — can name many objects	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
496	1	12	6	2	48.00	100.00	AE	Mathematics — addition improving steadily	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
497	1	12	7	2	60.00	100.00	ME	Environmental — excellent nature observation	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
498	1	12	8	2	62.00	100.00	ME	Hygiene — class hygiene monitor selected	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
499	1	12	9	2	65.00	100.00	ME	RE — knows bible stories well	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
500	1	12	10	2	70.00	100.00	ME	Creative Arts — outstanding class art display	2026-04-03 15:51:45.712898+00	2026-04-03 15:51:45.712898+00
501	1	13	4	4	65.00	100.00	ME	Literacy — reads short passages independently	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
502	1	13	5	4	62.00	100.00	ME	Kiswahili — excellent spoken Kiswahili	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
503	1	13	6	4	70.00	100.00	ME	Mathematics — addition and subtraction very good	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
504	1	13	7	4	68.00	100.00	ME	Environmental — wonderful class project	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
505	1	13	8	4	72.00	100.00	ME	Hygiene — always top in cleanliness check	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
506	1	13	9	4	74.00	100.00	ME	RE — attentive and thoughtful	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
507	1	13	10	4	78.00	100.00	EE	Creative Arts — first EE of the year	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
508	1	13	4	5	70.00	100.00	ME	Literacy — comprehension greatly improved	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
509	1	13	5	5	68.00	100.00	ME	Kiswahili — reads Kiswahili stories now	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
510	1	13	6	5	74.00	100.00	ME	Maths — multiplication tables mastered	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
511	1	13	7	5	72.00	100.00	ME	Environmental — science experiment excellent	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
512	1	13	8	5	75.00	100.00	ME	Hygiene — best in class report	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
513	1	13	9	5	77.00	100.00	EE	RE — wonderful story retelling	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
514	1	13	10	5	80.00	100.00	EE	Creative Arts — school art competition winner	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
515	1	13	4	6	76.00	100.00	EE	Literacy — year-end reading test top scorer	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
516	1	13	5	6	73.00	100.00	ME	Kiswahili — excellent composition	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
517	1	13	6	6	79.00	100.00	EE	Mathematics — best in class	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
518	1	13	7	6	75.00	100.00	ME	Environmental — fieldwork report commended	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
519	1	13	8	6	80.00	100.00	EE	Hygiene — maintains excellent standards	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
520	1	13	9	6	82.00	100.00	EE	RE — end-of-year reflection outstanding	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
521	1	13	10	6	85.00	100.00	EE	Creative Arts — county display selected	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
522	1	13	4	1	80.00	100.00	EE	Literacy — Grade 2 reading champion	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
523	1	13	5	1	77.00	100.00	EE	Kiswahili — excellent vocabulary	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
524	1	13	6	1	82.00	100.00	EE	Mathematics — number patterns mastered	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
525	1	13	7	1	79.00	100.00	EE	Environmental — nature journal excellent	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
526	1	13	8	1	83.00	100.00	EE	Hygiene — role model for younger pupils	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
527	1	13	9	1	85.00	100.00	EE	RE — scripture memory perfect	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
528	1	13	10	1	88.00	100.00	EE	Creative Arts — outstanding display	2026-04-03 15:51:45.803952+00	2026-04-03 15:51:45.803952+00
529	1	14	20	4	58.00	100.00	ME	English — good essay writing skills	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
530	1	14	21	4	55.00	100.00	ME	Kiswahili — oral skills strong	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
531	1	14	22	4	52.00	100.00	ME	Mathematics — algebra introduction grasped	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
532	1	14	23	4	60.00	100.00	ME	Integrated Science — lab skills developing	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
533	1	14	24	4	56.00	100.00	ME	Social Studies — geography project good	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
534	1	14	25	4	65.00	100.00	ME	Pre-Technical — design skills excellent	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
535	1	14	20	5	63.00	100.00	ME	English — creative writing much improved	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
536	1	14	21	5	60.00	100.00	ME	Kiswahili — composition skills growing	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
537	1	14	22	5	58.00	100.00	ME	Mathematics — fractions well understood	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
538	1	14	23	5	66.00	100.00	ME	Integrated Science — experiment results good	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
539	1	14	24	5	61.00	100.00	ME	Social Studies — map work excellent	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
540	1	14	25	5	70.00	100.00	ME	Pre-Technical — workshop project commended	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
541	1	14	20	6	68.00	100.00	ME	English — year-end essay well argued	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
542	1	14	21	6	65.00	100.00	ME	Kiswahili — reading comprehension strong	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
543	1	14	22	6	64.00	100.00	ME	Mathematics — notable improvement T3	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
544	1	14	23	6	72.00	100.00	ME	Integrated Science — top practical score	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
545	1	14	24	6	67.00	100.00	ME	Social Studies — Kenya history project excellent	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
546	1	14	25	6	75.00	100.00	ME	Pre-Technical — final project highly commended	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
547	1	14	20	1	73.00	100.00	ME	English — confident essay writing	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
548	1	14	21	1	70.00	100.00	ME	Kiswahili — vocabulary growing well	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
549	1	14	22	1	70.00	100.00	ME	Mathematics — first near-EE term	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
550	1	14	23	1	78.00	100.00	EE	Integrated Science — first EE! Lab report exemplary	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
551	1	14	24	1	72.00	100.00	ME	Social Studies — group presentation led well	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
552	1	14	25	1	80.00	100.00	EE	Pre-Technical — design project county finalist	2026-04-03 15:51:45.821008+00	2026-04-03 15:51:45.821008+00
553	1	15	20	4	78.00	100.00	EE	English — literary analysis outstanding	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
554	1	15	21	4	75.00	100.00	ME	Kiswahili — essay writing very good	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
555	1	15	22	4	82.00	100.00	EE	Mathematics — algebra and geometry top	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
556	1	15	23	4	80.00	100.00	EE	Integrated Science — best lab notebook	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
557	1	15	24	4	76.00	100.00	EE	Social Studies — research paper excellent	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
558	1	15	25	4	77.00	100.00	EE	Pre-Technical — project design superb	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
559	1	15	20	5	81.00	100.00	EE	English — debate team captain	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
560	1	15	21	5	78.00	100.00	EE	Kiswahili — top oral in stream	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
561	1	15	22	5	86.00	100.00	EE	Mathematics — close to perfect score	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
562	1	15	23	5	83.00	100.00	EE	Integrated Science — county science fair entry	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
563	1	15	24	5	79.00	100.00	EE	Social Studies — model geography project	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
564	1	15	25	5	81.00	100.00	EE	Pre-Technical — commended by external examiner	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
565	1	15	20	6	84.00	100.00	EE	English — school debate winner	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
566	1	15	21	6	81.00	100.00	EE	Kiswahili — top in school	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
567	1	15	22	6	89.00	100.00	EE	Mathematics — school record this term	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
568	1	15	23	6	86.00	100.00	EE	Integrated Science — top practical overall	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
569	1	15	24	6	83.00	100.00	EE	Social Studies — year best project	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
570	1	15	25	6	84.00	100.00	EE	Pre-Technical — distinction award	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
571	1	15	20	1	87.00	100.00	EE	English — Grade 9 best essay	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
572	1	15	21	1	84.00	100.00	EE	Kiswahili — literature assignment excellent	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
573	1	15	22	1	91.00	100.00	EE	Mathematics — top of JS division	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
574	1	15	23	1	88.00	100.00	EE	Integrated Science — research commended nationally	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
575	1	15	24	1	85.00	100.00	EE	Social Studies — Kenya civic award	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
576	1	15	25	1	87.00	100.00	EE	Pre-Technical — portfolio selected for exhibition	2026-04-03 15:51:45.826079+00	2026-04-03 15:51:45.826079+00
\.


--
-- Data for Name: invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.invoices (id, student_id, fee_structure_id, amount, amount_paid, status, created_at) FROM stdin;
4	4	1	15000.00	0.00	pending	2026-04-01 14:56:11.20791+00
6	6	1	15000.00	0.00	pending	2026-04-01 14:56:11.20791+00
7	7	1	15000.00	0.00	pending	2026-04-01 14:56:11.20791+00
8	8	1	15000.00	0.00	pending	2026-04-01 14:56:11.20791+00
1	1	1	15000.00	15000.00	paid	2026-04-01 14:56:11.20791+00
2	2	1	15000.00	7500.00	partial	2026-04-01 14:56:11.20791+00
3	3	1	15000.00	15000.00	paid	2026-04-01 14:56:11.20791+00
5	5	1	15000.00	5000.00	partial	2026-04-01 14:56:11.20791+00
9	1	2	12000.00	12000.00	paid	2026-04-03 15:22:31.209604+00
10	2	2	12000.00	12000.00	paid	2026-04-03 15:22:31.209604+00
11	3	2	12000.00	12000.00	paid	2026-04-03 15:22:31.209604+00
12	4	2	12000.00	12000.00	paid	2026-04-03 15:22:31.209604+00
13	5	2	12000.00	12000.00	paid	2026-04-03 15:22:31.209604+00
14	6	2	12000.00	12000.00	paid	2026-04-03 15:22:31.209604+00
15	7	2	12000.00	12000.00	paid	2026-04-03 15:22:31.209604+00
16	8	2	12000.00	4000.00	partial	2026-04-03 15:22:31.209604+00
17	9	2	12000.00	12000.00	paid	2026-04-03 15:22:31.209604+00
18	1	3	12000.00	12000.00	paid	2026-04-03 15:22:31.214296+00
19	2	3	12000.00	8000.00	partial	2026-04-03 15:22:31.214296+00
20	3	3	12000.00	12000.00	paid	2026-04-03 15:22:31.214296+00
21	4	3	12000.00	12000.00	paid	2026-04-03 15:22:31.214296+00
22	5	3	12000.00	12000.00	paid	2026-04-03 15:22:31.214296+00
23	6	3	12000.00	12000.00	paid	2026-04-03 15:22:31.214296+00
24	7	3	12000.00	12000.00	paid	2026-04-03 15:22:31.214296+00
25	8	3	12000.00	8000.00	partial	2026-04-03 15:22:31.214296+00
26	9	3	12000.00	12000.00	paid	2026-04-03 15:22:31.214296+00
27	1	4	10000.00	10000.00	paid	2026-04-03 15:22:31.217019+00
28	2	4	10000.00	10000.00	paid	2026-04-03 15:22:31.217019+00
29	3	4	10000.00	10000.00	paid	2026-04-03 15:22:31.217019+00
30	4	4	10000.00	10000.00	paid	2026-04-03 15:22:31.217019+00
31	5	4	10000.00	10000.00	paid	2026-04-03 15:22:31.217019+00
32	6	4	10000.00	10000.00	paid	2026-04-03 15:22:31.217019+00
33	7	4	10000.00	10000.00	paid	2026-04-03 15:22:31.217019+00
34	8	4	10000.00	6000.00	partial	2026-04-03 15:22:31.217019+00
35	9	4	10000.00	10000.00	paid	2026-04-03 15:22:31.217019+00
36	9	1	15000.00	15000.00	paid	2026-04-03 15:22:31.2199+00
37	10	2	12000.00	12000.00	paid	2026-04-03 15:29:37.23019+00
38	10	3	12000.00	12000.00	paid	2026-04-03 15:29:37.23019+00
39	10	4	10000.00	10000.00	paid	2026-04-03 15:29:37.23019+00
40	10	1	15000.00	15000.00	paid	2026-04-03 15:29:37.23019+00
41	11	2	12000.00	12000.00	paid	2026-04-03 15:29:37.235142+00
43	11	4	10000.00	10000.00	paid	2026-04-03 15:29:37.235142+00
44	11	1	15000.00	9000.00	partial	2026-04-03 15:29:37.235142+00
42	11	3	12000.00	12000.00	paid	2026-04-03 15:29:37.235142+00
45	12	1	15000.00	8000.00	partial	2026-04-03 15:51:45.830345+00
46	13	2	12000.00	12000.00	paid	2026-04-03 15:51:45.830345+00
47	13	3	12000.00	12000.00	paid	2026-04-03 15:51:45.830345+00
48	13	4	10000.00	10000.00	paid	2026-04-03 15:51:45.830345+00
49	13	1	15000.00	15000.00	paid	2026-04-03 15:51:45.830345+00
51	14	3	12000.00	12000.00	paid	2026-04-03 15:51:45.830345+00
52	14	4	10000.00	10000.00	paid	2026-04-03 15:51:45.830345+00
53	14	1	15000.00	15000.00	paid	2026-04-03 15:51:45.830345+00
54	15	2	12000.00	12000.00	paid	2026-04-03 15:51:45.830345+00
55	15	3	12000.00	12000.00	paid	2026-04-03 15:51:45.830345+00
56	15	4	10000.00	10000.00	paid	2026-04-03 15:51:45.830345+00
57	15	1	15000.00	15000.00	paid	2026-04-03 15:51:45.830345+00
50	14	2	12000.00	12000.00	paid	2026-04-03 15:51:45.830345+00
58	16	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
59	17	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
60	18	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
61	19	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
62	20	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
63	21	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
64	22	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
65	23	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
66	24	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
67	25	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
68	26	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
69	27	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
70	28	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
71	29	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
72	30	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
73	31	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
74	32	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
75	33	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
76	34	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
77	35	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
78	36	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
79	37	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
80	38	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
81	39	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
82	40	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
83	41	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
84	42	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
85	43	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
86	44	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
87	45	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
88	46	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
89	47	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
90	48	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
91	49	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
92	50	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
93	51	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
94	52	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
95	53	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
96	54	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
97	55	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
98	56	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
99	57	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
100	58	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
101	59	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
102	60	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
103	61	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
104	62	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
105	63	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
106	64	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
107	65	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
108	66	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
109	67	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
110	68	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
111	69	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
112	70	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
113	71	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
114	72	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
115	73	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
116	74	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
117	75	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
118	76	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
119	77	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
120	78	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
121	79	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
122	80	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
123	81	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
124	82	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
125	83	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
126	84	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
127	85	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
128	86	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
129	87	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
130	88	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
131	89	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
132	90	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
133	91	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
134	92	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
135	93	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
136	94	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
137	95	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
138	96	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
139	97	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
140	98	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
141	99	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
142	100	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
143	101	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
144	102	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
145	103	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
146	104	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
147	105	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
148	106	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
149	107	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
150	108	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
151	109	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
152	110	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
153	111	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
154	112	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
155	113	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
156	114	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
157	115	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
158	116	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
159	117	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
160	118	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
161	119	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
162	120	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
163	121	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
164	122	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
165	123	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
166	124	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
167	125	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
168	126	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
169	127	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
170	128	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
171	129	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
172	130	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
173	131	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
174	132	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
175	133	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
176	134	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
177	135	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
178	136	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
179	137	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
180	138	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
181	139	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
182	140	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
183	141	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
184	142	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
185	143	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
186	144	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
187	145	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
188	146	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
189	147	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
190	148	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
191	149	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
192	150	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
193	151	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
194	152	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
195	153	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
196	154	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
197	155	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
198	156	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
199	157	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
200	158	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
201	159	1	15000.00	9000.00	partial	2026-04-07 09:13:32.007811+00
202	160	1	15000.00	7500.00	partial	2026-04-07 09:13:32.007811+00
203	161	1	15000.00	5000.00	partial	2026-04-07 09:13:32.007811+00
204	162	1	15000.00	3000.00	partial	2026-04-07 09:13:32.007811+00
205	163	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
206	164	1	15000.00	0.00	pending	2026-04-07 09:13:32.007811+00
207	165	1	15000.00	15000.00	paid	2026-04-07 09:13:32.007811+00
\.


--
-- Data for Name: mpesa_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.mpesa_transactions (id, school_id, invoice_id, checkout_request_id, merchant_request_id, phone, amount, status, result_code, result_desc, mpesa_receipt_number, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: parents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.parents (id, school_id, name, email, phone, password_hash, created_at) FROM stdin;
1	1	Parent of Amina Wanjiku	parent.adm2024001@mail.com	070000002	$2b$10$52kteKiq9esOg.Zfb503E.Ft88/YmPdFL/uS6./3UMcbW/6i2obGm	2026-04-07 18:38:42.000197+00
2	1	Parent of Brian Kamau	parent.adm2024002@mail.com	070000003	$2b$10$rjNcAfwIxSLihyNV6CmFt.jfznMIHP1eIo0sgWzxcxUfw1qyHhNLK	2026-04-07 18:38:42.181406+00
3	1	Parent of Cynthia Akinyi	parent.adm2024003@mail.com	070000004	$2b$10$LawUC1m7.1sQjhFsdcYkUuqI2SBdBElT/FUl/ysFzfbvEU1LkSxzW	2026-04-07 18:38:42.293291+00
4	1	Parent of David Njoroge	parent.adm2024004@mail.com	070000005	$2b$10$iZrcGaNbOaZnp2ezuQfs2eI9krTWYgAB2hr8v4S7Fa6DBTDhx8.wW	2026-04-07 18:38:42.378093+00
5	1	Parent of Elizabeth Otieno	parent.adm2024005@mail.com	070000006	$2b$10$chC.3tgadoK3dGfuaaF6aO.52JgsCGKm58fqUQb8VY5x38hokSG3W	2026-04-07 18:38:42.493926+00
6	1	Parent of Francis Mwangi	parent.adm2024006@mail.com	070000007	$2b$10$BVrmq8PF9I5fJiWHJZ.8Z.nVeaP9gvbE7qyhaj8kyv77CPRF/ZADm	2026-04-07 18:38:42.595048+00
7	1	Parent of Grace Chebet	parent.adm2024007@mail.com	070000008	$2b$10$eN9mqFluk3ar3tvnCkRKJO5WeLxsuoK0r1MpDSM6WwuL6sbJ9mhnu	2026-04-07 18:38:42.698579+00
8	1	Parent of Henry Odhiambo	parent.adm2024008@mail.com	070000009	$2b$10$G8tnrdwC9amDB/NiS7Lcv.umozgi8kuDbBwlfDWwPXiGeWF0X93Jy	2026-04-07 18:38:42.793918+00
9	1	Parent of Isabella Ndung'u	parent.adm2024009@mail.com	070000010	$2b$10$XH4yz0LfTfEcastxAxuC0ulK5wsBgJdZrMtTve8/eZmL73pqrVi7e	2026-04-07 18:38:42.897339+00
10	1	Parent of James Kariuki	parent.adm2024010@mail.com	070000011	$2b$10$o254ESveJFKxVRB.gekdcuMdtBQs5wfmWaRIUxwD/.DjvyT7oP4DS	2026-04-07 18:38:42.99968+00
11	1	Parent of Karin Mutua	parent.adm2024011@mail.com	070000012	$2b$10$rrND6wRVeSpFvZmm9chZauKNHagXKvBE6ZGrkILbYB3C62UQTlGIq	2026-04-07 18:38:43.105959+00
12	1	Parent of Lilian Adhiambo	parent.adm2024012@mail.com	070000013	$2b$10$VrMOntRUs494cKR5qHam1.rmdjcilu1P1QxhHmf1XhYqcUf/RqB2.	2026-04-07 18:38:43.239297+00
13	1	Parent of Michael Gitahi	parent.adm2024013@mail.com	070000014	$2b$10$wfgTAMD9VRwZPYg7LIaDxuqZCOf14jz18VgQRwB0hIKIoEtNsLMVe	2026-04-07 18:38:43.332079+00
14	1	Parent of Nancy Wairimu	parent.adm2024014@mail.com	070000015	$2b$10$58EUfIW.P95k73VjniBEFOlyy1O334r3dO5KNW6jR45D0Br79IKoq	2026-04-07 18:38:43.44202+00
15	1	Parent of Oscar Maina	parent.adm2024015@mail.com	070000016	$2b$10$TDd64EVIyjuk7HOuzpaZO..2LV9gRi2e9YHADseVsACWazTrNKy6a	2026-04-07 18:38:43.549147+00
16	1	Parent of Ivan Ogot	parent.adm2024106@mail.com	070000107	$2b$10$/XQoayPaAYyX1mW67MIrc.LB8pomHI4SE0y37sYVVbRWJsyhE83Ka	2026-04-07 18:38:43.666663+00
17	1	Parent of Judith Ronoh	parent.adm2024107@mail.com	070000108	$2b$10$.ENWTDQ2zSA03wv2xAibruZjo60i.tlGDr2091BYLTsqSO9ik72NC	2026-04-07 18:38:43.765215+00
18	1	Parent of Kobus Kiprotich	parent.adm2024108@mail.com	070000109	$2b$10$ABtoCFVk2LPy6bASm7aAb.rxTHpYFXHKy0AoSnkDpOFmdNLdK0dFO	2026-04-07 18:38:43.865974+00
19	1	Parent of Leah Cheptanui	parent.adm2024109@mail.com	070000110	$2b$10$Cib81rIleH86RvDpVYmOs.T5BN9.5tOVFu.RMNKIKLzbt/iPwSbhG	2026-04-07 18:38:43.99687+00
20	1	Parent of Maureen Njoki	parent.adm2024110@mail.com	070000111	$2b$10$XmT.qNJn04fiFGY6J8cfzuThYegDo7CDOc85Ojgn/GB6Yuy0M1HC6	2026-04-07 18:38:44.107598+00
21	1	Parent of Nathan Ochieng	parent.adm2024111@mail.com	070000112	$2b$10$MUmX75bXXvXOqpxGQnS58ek5GZ5dqc67OF/75x/N9RsMjXlgfLXRG	2026-04-07 18:38:44.205026+00
22	1	Parent of Olivia Chebet	parent.adm2024112@mail.com	070000113	$2b$10$TcfqU5LTP6kase1ZuO8NQ.rmjxjU1Xb1nTSNc2BwPxo2EQwUh.vOe	2026-04-07 18:38:44.306827+00
23	1	Parent of Philip Waweru	parent.adm2024113@mail.com	070000114	$2b$10$RtTlHgVSlgzRUxbQbZp.GO6FbHxBp2d4vdWZ8M/wQyZ90N3bKAA.W	2026-04-07 18:38:44.406911+00
24	1	Parent of Rose Cheptoo	parent.adm2024114@mail.com	070000115	$2b$10$It6TYBTEKZwhDO9DCv0lfu9217.os/COelqZcE7gUz9DD8j.X2DnG	2026-04-07 18:38:44.506403+00
25	1	Parent of Steve Karanja	parent.adm2024115@mail.com	070000116	$2b$10$7N7l6r90oUKBpuZelK97NOKz6ClkZ8e84zwD2f/g9ai1ynTjfNRBW	2026-04-07 18:38:44.605654+00
26	1	Parent of Tabitha Mwangi	parent.adm2024116@mail.com	070000117	$2b$10$E8wxBNRU.KhnrY06cInRGOoL2tBIGS/nqbLEn7qiZoSn.LChUF3bG	2026-04-07 18:38:44.706225+00
27	1	Parent of Umar Juma	parent.adm2024117@mail.com	070000118	$2b$10$35sxhlZUePfkjELv0CmB2.ciUbtqTmJnzdqpe4yB.9evlYwolP9gm	2026-04-07 18:38:44.802669+00
28	1	Parent of Vivian Cheruiyot	parent.adm2024118@mail.com	070000119	$2b$10$jw8jQDMoB5WYR34iGxQhxelIatoy155te59q52AjbAT.q1k7oXNnu	2026-04-07 18:38:44.909832+00
29	1	Parent of Wellington Sigei	parent.adm2024119@mail.com	070000120	$2b$10$1guWU3PMjo5hszoY9jW8EehJDHQXqrHl0BP6/7X.EY42xgBp5RTji	2026-04-07 18:38:45.017868+00
30	1	Parent of Ximena Mwaka	parent.adm2024120@mail.com	070000121	$2b$10$JIzdm4SQpk/E6Z.nl5AUMeb8S3twYLXXUVXaC76FZ78J0nd7dDhHO	2026-04-07 18:38:45.110422+00
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payments (id, invoice_id, student_id, amount, transaction_id, notes, created_at) FROM stdin;
1	1	1	15000.00	QFG7X8YZ01	Full payment - Term 1 2026	2026-04-01 14:56:23.792843+00
2	2	2	7500.00	QFG7X8YZ02	Partial payment	2026-04-01 14:56:23.792843+00
3	3	3	15000.00	QFG7X8YZ03	Full payment	2026-04-01 14:56:23.792843+00
4	5	5	5000.00	QFG7X8YZ04	Initial deposit	2026-04-01 14:56:23.792843+00
5	9	1	12000.00	PB1JK25T101	M-Pesa payment — John Kamau Term 1 2025	2026-04-03 15:23:16.093088+00
6	10	2	6000.00	PB1MW25T101	M-Pesa instalment 1 of 2 — Mary Wanjiku	2026-04-03 15:23:16.093088+00
7	10	2	6000.00	PB1MW25T102	M-Pesa instalment 2 of 2 — Mary Wanjiku	2026-04-03 15:23:16.093088+00
8	11	3	12000.00	PB1PO25T101	M-Pesa payment — Peter Odhiambo Term 1 2025	2026-04-03 15:23:16.093088+00
9	12	4	5000.00	PB1GN25T101	M-Pesa instalment 1 of 2 — Grace Njeri	2026-04-03 15:23:16.093088+00
10	12	4	7000.00	PB1GN25T102	M-Pesa instalment 2 of 2 — Grace Njeri	2026-04-03 15:23:16.093088+00
11	13	5	12000.00	PB1DM25T101	M-Pesa payment — David Mutua Term 1 2025	2026-04-03 15:23:16.093088+00
12	14	6	6000.00	PB1AA25T101	M-Pesa instalment 1 of 2 — Agnes Achieng	2026-04-03 15:23:16.093088+00
13	14	6	6000.00	PB1AA25T102	M-Pesa instalment 2 of 2 — Agnes Achieng	2026-04-03 15:23:16.093088+00
14	15	7	12000.00	PB1JM25T101	M-Pesa payment — James Mwangi Term 1 2025	2026-04-03 15:23:16.093088+00
15	16	8	4000.00	PB1FW25T101	M-Pesa partial — Faith Wambui Term 1 2025	2026-04-03 15:23:16.093088+00
16	17	9	12000.00	PB1MA25T101	M-Pesa payment — Malika Andrew Term 1 2025	2026-04-03 15:23:16.093088+00
17	18	1	12000.00	PB2JK25T201	M-Pesa payment — John Kamau Term 2 2025	2026-04-03 15:23:16.149533+00
18	19	2	8000.00	PB2MW25T201	M-Pesa partial — Mary Wanjiku Term 2 2025	2026-04-03 15:23:16.149533+00
19	20	3	12000.00	PB2PO25T201	M-Pesa payment — Peter Odhiambo Term 2 2025	2026-04-03 15:23:16.149533+00
20	21	4	12000.00	PB2GN25T201	M-Pesa payment — Grace Njeri Term 2 2025	2026-04-03 15:23:16.149533+00
21	22	5	5000.00	PB2DM25T201	M-Pesa instalment 1 of 2 — David Mutua	2026-04-03 15:23:16.149533+00
22	22	5	7000.00	PB2DM25T202	M-Pesa instalment 2 of 2 — David Mutua	2026-04-03 15:23:16.149533+00
23	23	6	12000.00	PB2AA25T201	M-Pesa payment — Agnes Achieng Term 2 2025	2026-04-03 15:23:16.149533+00
24	24	7	12000.00	PB2JM25T201	M-Pesa payment — James Mwangi Term 2 2025	2026-04-03 15:23:16.149533+00
25	25	8	4000.00	PB2FW25T201	M-Pesa partial 1 — Faith Wambui Term 2 2025	2026-04-03 15:23:16.149533+00
26	25	8	4000.00	PB2FW25T202	M-Pesa partial 2 — Faith Wambui Term 2 2025	2026-04-03 15:23:16.149533+00
27	26	9	12000.00	PB2MA25T201	M-Pesa payment — Malika Andrew Term 2 2025	2026-04-03 15:23:16.149533+00
28	27	1	10000.00	PB3JK25T301	M-Pesa payment — John Kamau Term 3 2025	2026-04-03 15:23:16.153964+00
29	28	2	5000.00	PB3MW25T301	M-Pesa late instalment 1 — Mary Wanjiku	2026-04-03 15:23:16.153964+00
30	28	2	5000.00	PB3MW25T302	M-Pesa late instalment 2 — Mary Wanjiku	2026-04-03 15:23:16.153964+00
31	29	3	10000.00	PB3PO25T301	M-Pesa payment — Peter Odhiambo Term 3 2025	2026-04-03 15:23:16.153964+00
32	30	4	10000.00	PB3GN25T301	M-Pesa payment — Grace Njeri Term 3 2025	2026-04-03 15:23:16.153964+00
33	31	5	10000.00	PB3DM25T301	M-Pesa payment — David Mutua Term 3 2025	2026-04-03 15:23:16.153964+00
34	32	6	10000.00	PB3AA25T301	M-Pesa payment — Agnes Achieng Term 3 2025	2026-04-03 15:23:16.153964+00
35	33	7	10000.00	PB3JM25T301	M-Pesa payment — James Mwangi Term 3 2025	2026-04-03 15:23:16.153964+00
36	34	8	6000.00	PB3FW25T301	M-Pesa partial — Faith Wambui Term 3 2025	2026-04-03 15:23:16.153964+00
37	35	9	10000.00	PB3MA25T301	M-Pesa payment — Malika Andrew Term 3 2025	2026-04-03 15:23:16.153964+00
38	36	9	15000.00	PB0MA26T101	M-Pesa payment — Malika Andrew Term 1 2026	2026-04-03 15:23:16.156952+00
39	37	10	12000.00	SS1SO25T101	M-Pesa payment — Samuel Ochieng Term 1 2025	2026-04-03 15:30:05.594687+00
40	38	10	12000.00	SS2SO25T201	M-Pesa payment — Samuel Ochieng Term 2 2025	2026-04-03 15:30:05.594687+00
41	39	10	10000.00	SS3SO25T301	M-Pesa payment — Samuel Ochieng Term 3 2025	2026-04-03 15:30:05.594687+00
42	40	10	15000.00	SS4SO26T101	M-Pesa payment — Samuel Ochieng Term 1 2026	2026-04-03 15:30:05.594687+00
43	41	11	7000.00	SS1CM25T101	M-Pesa instalment 1 of 2 — Christine Mutiso	2026-04-03 15:30:05.598343+00
44	41	11	5000.00	SS1CM25T102	M-Pesa instalment 2 of 2 — Christine Mutiso	2026-04-03 15:30:05.598343+00
45	42	11	10000.00	SS2CM25T201	M-Pesa first instalment — Christine Mutiso	2026-04-03 15:30:05.598343+00
46	42	11	2000.00	SS2CM25T202	M-Pesa balance cleared — Christine Mutiso	2026-04-03 15:30:05.598343+00
47	43	11	10000.00	SS3CM25T301	M-Pesa payment — Christine Mutiso Term 3 2025	2026-04-03 15:30:05.598343+00
48	44	11	9000.00	SS4CM26T101	M-Pesa partial — Christine Mutiso Term 1 2026	2026-04-03 15:30:05.598343+00
49	45	12	8000.00	LP1BA26T101	M-Pesa partial — Brenda Achieng enrolment	2026-04-03 15:51:45.834217+00
50	46	13	12000.00	LP2KM25T101	M-Pesa — Kevin Mutuku Term 1 2025	2026-04-03 15:51:45.834217+00
51	47	13	12000.00	LP2KM25T201	M-Pesa — Kevin Mutuku Term 2 2025	2026-04-03 15:51:45.834217+00
52	48	13	10000.00	LP2KM25T301	M-Pesa — Kevin Mutuku Term 3 2025	2026-04-03 15:51:45.834217+00
53	49	13	15000.00	LP2KM26T101	M-Pesa — Kevin Mutuku Term 1 2026	2026-04-03 15:51:45.834217+00
54	50	14	10000.00	JS1BO25T101	M-Pesa instalment — Brian Otieno T1 2025	2026-04-03 15:51:45.834217+00
55	50	14	2000.00	JS1BO25T102	M-Pesa balance cleared — Brian Otieno	2026-04-03 15:51:45.834217+00
56	51	14	12000.00	JS1BO25T201	M-Pesa — Brian Otieno Term 2 2025	2026-04-03 15:51:45.834217+00
57	52	14	10000.00	JS1BO25T301	M-Pesa — Brian Otieno Term 3 2025	2026-04-03 15:51:45.834217+00
58	53	14	15000.00	JS1BO26T101	M-Pesa — Brian Otieno Term 1 2026	2026-04-03 15:51:45.834217+00
59	54	15	12000.00	JS2DW25T101	M-Pesa — Diana Waweru Term 1 2025	2026-04-03 15:51:45.834217+00
60	55	15	12000.00	JS2DW25T201	M-Pesa — Diana Waweru Term 2 2025	2026-04-03 15:51:45.834217+00
61	56	15	10000.00	JS2DW25T301	M-Pesa — Diana Waweru Term 3 2025	2026-04-03 15:51:45.834217+00
62	57	15	15000.00	JS2DW26T101	M-Pesa — Diana Waweru Term 1 2026	2026-04-03 15:51:45.834217+00
\.


--
-- Data for Name: schools; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.schools (id, name, address, phone, email, created_at, mpesa_shortcode, mpesa_consumer_key, mpesa_consumer_secret, mpesa_passkey, mpesa_env, mpesa_callback_url) FROM stdin;
1	Demo Primary School	123 School Road	+254700000000	admin@school.com	2026-04-01 15:07:13.384633+00	\N	\N	\N	\N	sandbox	\N
\.


--
-- Data for Name: session; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.session (sid, sess, expire) FROM stdin;
DS02fZYdShcxLCAowZDLCrtgaicJp5j8	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-13T15:11:16.471Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"adminId":1,"schoolId":1}	2026-04-13 15:11:17
qmQoEUitAF8pv8_hAujGRBHoHSzhvVlh	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-13T20:13:40.063Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"staffId":4,"staffSchoolId":1}	2026-04-13 20:13:46
q8s7pgsor6drjrPbOkmt27MuI1TE-Qnb	{"cookie":{"originalMaxAge":604799999,"expires":"2026-04-13T20:15:41.299Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"staffId":4,"staffSchoolId":1}	2026-04-13 20:15:42
98YhChPwBmDrCnDSsF1fIPxYKosIE6-P	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-13T20:15:41.482Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"adminId":1,"schoolId":1}	2026-04-13 20:15:42
EobogceE8v5yr1WhLZ8czIvYdhHV081O	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-13T21:04:41.106Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"adminId":1,"schoolId":1}	2026-04-13 21:05:20
2YPqKyFm_owKH4IGKEbC39SgTdOObgeC	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-13T20:45:03.139Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"adminId":1,"schoolId":1}	2026-04-13 20:47:52
-u1P4HLFbgDo8ckNCXxj4IV-dVclv80e	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-13T20:10:15.793Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"adminId":1,"schoolId":1}	2026-04-13 21:52:28
gwtZBOdz3zq-JG8D8NMVC38s1IZGHgtw	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-13T21:53:43.431Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"adminId":1,"schoolId":1}	2026-04-13 21:53:44
y-PfQ-Gb3UinUFFOiRPSIxQjamnUNqAm	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-13T21:53:50.587Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"adminId":1,"schoolId":1}	2026-04-13 21:54:25
WdrmctUFzTV7120_kF-wGJ32zB0uP661	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-14T08:51:42.767Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"adminId":1,"schoolId":1}	2026-04-14 08:51:43
dKF55XKQhRYR6DsAar_IkT9IPS-gRkGr	{"cookie":{"originalMaxAge":604800000,"expires":"2026-04-14T08:42:52.603Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"staffId":4,"staffSchoolId":1}	2026-04-14 08:58:38
\.


--
-- Data for Name: sms_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sms_logs (id, school_id, channel, message, recipients, sent, failed, triggered_by, created_at) FROM stdin;
1	1	sms	Dear Parent of {student}, school resumes next week.	8	0	8	bulk:all	2026-04-01 16:30:12.184315+00
\.


--
-- Data for Name: staff; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.staff (id, school_id, name, email, phone, role, subject, employee_number, status, created_at, updated_at, password_hash) FROM stdin;
25	1	Mr. George Kiprop	gkiprop@school.edu	070000008	teacher	Computer Studies, Mathematics	T009	active	2026-04-07 18:38:41.844152+00	2026-04-07 18:42:35.366+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
4	1	Jane Wanjiku	jane@school.com	\N	teacher	Mathematics	\N	active	2026-04-06 20:10:21.918403+00	2026-04-06 20:10:21.918403+00	$2b$10$h5ADgQCZ7y1md0G/.g0aEOs6fHeKAJa6WYrTIxpyFmSr9O1v1unEq
6	1	Mr. David Omondi	david.omondi@demo.school	0711000001	principal	\N	EMP001	active	2026-04-06 21:14:31.522615+00	2026-04-06 21:14:31.522615+00	\N
7	1	Mrs. Grace Kamau	grace.kamau@demo.school	0711000002	accountant	\N	EMP002	active	2026-04-06 21:14:31.522615+00	2026-04-06 21:14:31.522615+00	\N
8	1	Mr. Samuel Otieno	samuel.otieno@demo.school	0711000003	teacher	Science	EMP003	active	2026-04-06 21:14:31.522615+00	2026-04-06 21:14:31.522615+00	\N
9	1	Ms. Patricia Wangari	patricia.w@demo.school	0711000004	teacher	Social Studies	EMP004	active	2026-04-06 21:14:31.522615+00	2026-04-06 21:14:31.522615+00	\N
10	1	Mr. Brian Mwenda	brian.mwenda@demo.school	0711000005	teacher	English	EMP005	active	2026-04-06 21:14:31.522615+00	2026-04-06 21:14:31.522615+00	\N
11	1	Ms. Lilian Aoko	lilian.aoko@demo.school	0711000006	teacher	Kiswahili	EMP006	active	2026-04-06 21:14:31.522615+00	2026-04-06 21:14:31.522615+00	\N
12	1	Mr. James Kariuki	james.kariuki@demo.school	0711000007	teacher	Creative Arts	EMP007	active	2026-04-06 21:14:31.522615+00	2026-04-06 21:14:31.522615+00	\N
13	1	Ms. Angela Chebet	angela.chebet@demo.school	0711000008	admin	\N	EMP008	active	2026-04-06 21:14:31.522615+00	2026-04-06 21:14:31.522615+00	\N
26	1	Mrs. Jane Wanjiku	jwanjiku@school.edu	070000009	teacher	Science, Environmental Activities	T010	active	2026-04-07 18:38:41.850287+00	2026-04-07 18:42:35.37+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
27	1	Mr. Isaac Odhiambo	iodhiambo@school.edu	070000010	teacher	Business Studies, Economics	T011	active	2026-04-07 18:38:41.856143+00	2026-04-07 18:42:35.373+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
28	1	Dr. Mary Wanjiku	principal@school.edu	0712345678	principal	School Administration	P001	active	2026-04-07 18:42:51.335959+00	2026-04-07 18:42:51.335959+00	$2b$10$7ziDr38M8QON/F7Peju.v.KbeQZJlLOwqMiY4uiijIL4XYY8oj5aS
17	1	Mr. James Waweru	jwaweru@school.edu	070000000	teacher	Mathematics, Physics	T001	active	2026-04-07 18:38:41.783047+00	2026-04-07 18:42:35.339+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
18	1	Mrs. Sarah Akinyi	sakinyi@school.edu	070000001	teacher	English, Literature	T002	active	2026-04-07 18:38:41.791273+00	2026-04-07 18:42:35.345+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
19	1	Mr. Peter Kamau	pkamau@school.edu	070000002	teacher	Biology, Chemistry	T003	active	2026-04-07 18:38:41.805719+00	2026-04-07 18:42:35.349+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
20	1	Ms. Grace Muthoni	gmuthoni@school.edu	070000003	teacher	Kiswahili, Social Studies	T004	active	2026-04-07 18:38:41.811586+00	2026-04-07 18:42:35.352+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
21	1	Mr. Daniel Otieno	dotieno@school.edu	070000004	teacher	History, CRE	T005	active	2026-04-07 18:38:41.816854+00	2026-04-07 18:42:35.355+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
22	1	Mrs. Esther Chebet	echebet@school.edu	070000005	teacher	Home Science, Art	T006	active	2026-04-07 18:38:41.827148+00	2026-04-07 18:42:35.358+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
23	1	Mr. Francis Omollo	fomollo@school.edu	070000006	teacher	Geography, Agriculture	T007	active	2026-04-07 18:38:41.834908+00	2026-04-07 18:42:35.361+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
24	1	Ms. Mercy Ndungu	mndungu@school.edu	070000007	teacher	Music, Physical Education	T008	active	2026-04-07 18:38:41.840054+00	2026-04-07 18:42:35.363+00	$2b$10$p2Rbmk6P9bQ98fqMqmul2O7ib7yai9AWCbITpyanzpWl80Mvtdf9y
\.


--
-- Data for Name: staff_invite_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.staff_invite_tokens (id, staff_id, token, expires_at, used_at, created_at) FROM stdin;
\.


--
-- Data for Name: student_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.student_accounts (id, school_id, student_id, admission_number, password_hash, created_at, updated_at) FROM stdin;
1	1	166	ADM2024001	$2b$10$52kteKiq9esOg.Zfb503E.Ft88/YmPdFL/uS6./3UMcbW/6i2obGm	2026-04-07 18:38:41.994056+00	2026-04-07 18:38:41.994056+00
2	1	167	ADM2024002	$2b$10$rjNcAfwIxSLihyNV6CmFt.jfznMIHP1eIo0sgWzxcxUfw1qyHhNLK	2026-04-07 18:38:42.169863+00	2026-04-07 18:38:42.169863+00
3	1	168	ADM2024003	$2b$10$LawUC1m7.1sQjhFsdcYkUuqI2SBdBElT/FUl/ysFzfbvEU1LkSxzW	2026-04-07 18:38:42.267978+00	2026-04-07 18:38:42.267978+00
4	1	169	ADM2024004	$2b$10$iZrcGaNbOaZnp2ezuQfs2eI9krTWYgAB2hr8v4S7Fa6DBTDhx8.wW	2026-04-07 18:38:42.374562+00	2026-04-07 18:38:42.374562+00
5	1	170	ADM2024005	$2b$10$chC.3tgadoK3dGfuaaF6aO.52JgsCGKm58fqUQb8VY5x38hokSG3W	2026-04-07 18:38:42.46661+00	2026-04-07 18:38:42.46661+00
6	1	171	ADM2024006	$2b$10$BVrmq8PF9I5fJiWHJZ.8Z.nVeaP9gvbE7qyhaj8kyv77CPRF/ZADm	2026-04-07 18:38:42.568011+00	2026-04-07 18:38:42.568011+00
7	1	172	ADM2024007	$2b$10$eN9mqFluk3ar3tvnCkRKJO5WeLxsuoK0r1MpDSM6WwuL6sbJ9mhnu	2026-04-07 18:38:42.69455+00	2026-04-07 18:38:42.69455+00
8	1	173	ADM2024008	$2b$10$G8tnrdwC9amDB/NiS7Lcv.umozgi8kuDbBwlfDWwPXiGeWF0X93Jy	2026-04-07 18:38:42.775642+00	2026-04-07 18:38:42.775642+00
9	1	174	ADM2024009	$2b$10$XH4yz0LfTfEcastxAxuC0ulK5wsBgJdZrMtTve8/eZmL73pqrVi7e	2026-04-07 18:38:42.892709+00	2026-04-07 18:38:42.892709+00
10	1	175	ADM2024010	$2b$10$o254ESveJFKxVRB.gekdcuMdtBQs5wfmWaRIUxwD/.DjvyT7oP4DS	2026-04-07 18:38:42.993386+00	2026-04-07 18:38:42.993386+00
11	1	176	ADM2024011	$2b$10$rrND6wRVeSpFvZmm9chZauKNHagXKvBE6ZGrkILbYB3C62UQTlGIq	2026-04-07 18:38:43.099917+00	2026-04-07 18:38:43.099917+00
12	1	177	ADM2024012	$2b$10$VrMOntRUs494cKR5qHam1.rmdjcilu1P1QxhHmf1XhYqcUf/RqB2.	2026-04-07 18:38:43.228698+00	2026-04-07 18:38:43.228698+00
13	1	178	ADM2024013	$2b$10$wfgTAMD9VRwZPYg7LIaDxuqZCOf14jz18VgQRwB0hIKIoEtNsLMVe	2026-04-07 18:38:43.328382+00	2026-04-07 18:38:43.328382+00
14	1	179	ADM2024014	$2b$10$58EUfIW.P95k73VjniBEFOlyy1O334r3dO5KNW6jR45D0Br79IKoq	2026-04-07 18:38:43.437094+00	2026-04-07 18:38:43.437094+00
15	1	180	ADM2024015	$2b$10$TDd64EVIyjuk7HOuzpaZO..2LV9gRi2e9YHADseVsACWazTrNKy6a	2026-04-07 18:38:43.544654+00	2026-04-07 18:38:43.544654+00
16	1	181	ADM2024106	$2b$10$/XQoayPaAYyX1mW67MIrc.LB8pomHI4SE0y37sYVVbRWJsyhE83Ka	2026-04-07 18:38:43.663319+00	2026-04-07 18:38:43.663319+00
17	1	182	ADM2024107	$2b$10$.ENWTDQ2zSA03wv2xAibruZjo60i.tlGDr2091BYLTsqSO9ik72NC	2026-04-07 18:38:43.761197+00	2026-04-07 18:38:43.761197+00
18	1	183	ADM2024108	$2b$10$ABtoCFVk2LPy6bASm7aAb.rxTHpYFXHKy0AoSnkDpOFmdNLdK0dFO	2026-04-07 18:38:43.860285+00	2026-04-07 18:38:43.860285+00
19	1	184	ADM2024109	$2b$10$Cib81rIleH86RvDpVYmOs.T5BN9.5tOVFu.RMNKIKLzbt/iPwSbhG	2026-04-07 18:38:43.992779+00	2026-04-07 18:38:43.992779+00
20	1	185	ADM2024110	$2b$10$XmT.qNJn04fiFGY6J8cfzuThYegDo7CDOc85Ojgn/GB6Yuy0M1HC6	2026-04-07 18:38:44.102261+00	2026-04-07 18:38:44.102261+00
21	1	186	ADM2024111	$2b$10$MUmX75bXXvXOqpxGQnS58ek5GZ5dqc67OF/75x/N9RsMjXlgfLXRG	2026-04-07 18:38:44.20119+00	2026-04-07 18:38:44.20119+00
22	1	187	ADM2024112	$2b$10$TcfqU5LTP6kase1ZuO8NQ.rmjxjU1Xb1nTSNc2BwPxo2EQwUh.vOe	2026-04-07 18:38:44.301781+00	2026-04-07 18:38:44.301781+00
23	1	188	ADM2024113	$2b$10$RtTlHgVSlgzRUxbQbZp.GO6FbHxBp2d4vdWZ8M/wQyZ90N3bKAA.W	2026-04-07 18:38:44.402699+00	2026-04-07 18:38:44.402699+00
24	1	189	ADM2024114	$2b$10$It6TYBTEKZwhDO9DCv0lfu9217.os/COelqZcE7gUz9DD8j.X2DnG	2026-04-07 18:38:44.501985+00	2026-04-07 18:38:44.501985+00
25	1	190	ADM2024115	$2b$10$7N7l6r90oUKBpuZelK97NOKz6ClkZ8e84zwD2f/g9ai1ynTjfNRBW	2026-04-07 18:38:44.601807+00	2026-04-07 18:38:44.601807+00
26	1	191	ADM2024116	$2b$10$E8wxBNRU.KhnrY06cInRGOoL2tBIGS/nqbLEn7qiZoSn.LChUF3bG	2026-04-07 18:38:44.699622+00	2026-04-07 18:38:44.699622+00
27	1	192	ADM2024117	$2b$10$35sxhlZUePfkjELv0CmB2.ciUbtqTmJnzdqpe4yB.9evlYwolP9gm	2026-04-07 18:38:44.798604+00	2026-04-07 18:38:44.798604+00
28	1	193	ADM2024118	$2b$10$jw8jQDMoB5WYR34iGxQhxelIatoy155te59q52AjbAT.q1k7oXNnu	2026-04-07 18:38:44.906103+00	2026-04-07 18:38:44.906103+00
29	1	194	ADM2024119	$2b$10$1guWU3PMjo5hszoY9jW8EehJDHQXqrHl0BP6/7X.EY42xgBp5RTji	2026-04-07 18:38:45.000852+00	2026-04-07 18:38:45.000852+00
30	1	195	ADM2024120	$2b$10$JIzdm4SQpk/E6Z.nl5AUMeb8S3twYLXXUVXaC76FZ78J0nd7dDhHO	2026-04-07 18:38:45.105267+00	2026-04-07 18:38:45.105267+00
\.


--
-- Data for Name: student_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.student_documents (id, school_id, student_id, document_type, file_name, object_path, file_size, mime_type, uploaded_by, created_at) FROM stdin;
\.


--
-- Data for Name: student_parents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.student_parents (student_id, parent_id) FROM stdin;
166	1
167	2
168	3
169	4
170	5
171	6
172	7
173	8
174	9
175	10
176	11
177	12
178	13
179	14
180	15
181	16
182	17
183	18
184	19
185	20
186	21
187	22
188	23
189	24
190	25
191	26
192	27
193	28
194	29
195	30
\.


--
-- Data for Name: students; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.students (id, name, admission_number, class, parent_phone, created_at, updated_at, school_id, stream, gender, date_of_birth, admission_date, parent_name, parent_email, photo_url) FROM stdin;
1	John Kamau	ADM001	Grade 4	+254712345678	2026-04-01 14:55:55.667602+00	2026-04-01 14:55:55.667602+00	1	\N	\N	\N	\N	\N	\N	\N
2	Mary Wanjiku	ADM002	Grade 4	+254723456789	2026-04-01 14:55:55.667602+00	2026-04-01 14:55:55.667602+00	1	\N	\N	\N	\N	\N	\N	\N
3	Peter Odhiambo	ADM003	Grade 5	+254734567890	2026-04-01 14:55:55.667602+00	2026-04-01 14:55:55.667602+00	1	\N	\N	\N	\N	\N	\N	\N
4	Grace Njeri	ADM004	Grade 5	+254745678901	2026-04-01 14:55:55.667602+00	2026-04-01 14:55:55.667602+00	1	\N	\N	\N	\N	\N	\N	\N
5	David Mutua	ADM005	Grade 6	+254756789012	2026-04-01 14:55:55.667602+00	2026-04-01 14:55:55.667602+00	1	\N	\N	\N	\N	\N	\N	\N
6	Agnes Achieng	ADM006	Grade 6	+254767890123	2026-04-01 14:55:55.667602+00	2026-04-01 14:55:55.667602+00	1	\N	\N	\N	\N	\N	\N	\N
7	James Mwangi	ADM007	Grade 3	+254778901234	2026-04-01 14:55:55.667602+00	2026-04-01 14:55:55.667602+00	1	\N	\N	\N	\N	\N	\N	\N
8	Faith Wambui	ADM008	Grade 3	+254789012345	2026-04-01 14:55:55.667602+00	2026-04-01 14:55:55.667602+00	1	\N	\N	\N	\N	\N	\N	\N
9	Malika Andrew	ADM-009	Grade 11	+2547893456	2026-04-03 13:00:36.029464+00	2026-04-03 13:00:36.029464+00	1	West	Female	2012-05-03	2026-06-02	Jane Malika	janemalika12@gmail.com	\N
10	Samuel Ochieng	ADM010	Grade 12	+254712345610	2026-04-03 15:28:19.698702+00	2026-04-03 15:28:19.698702+00	1	Science	Male	2006-03-14	2019-01-10	Thomas Ochieng	thomas.ochieng@gmail.com	\N
11	Christine Mutiso	ADM011	Grade 10	+254712345611	2026-04-03 15:28:19.698702+00	2026-04-03 15:28:19.698702+00	1	Humanities	Female	2008-07-22	2021-01-12	Rachel Mutiso	rachel.mutiso@gmail.com	\N
12	Brenda Achieng	ADM012	PP1	+254712345612	2026-04-03 15:50:41.658048+00	2026-04-03 15:50:41.658048+00	1		Female	2020-05-18	2026-01-08	Alice Achieng	alice.achieng@gmail.com	\N
13	Kevin Mutuku	ADM013	Grade 2	+254712345613	2026-04-03 15:50:41.658048+00	2026-04-03 15:50:41.658048+00	1		Male	2018-09-03	2023-01-10	Joseph Mutuku	joseph.mutuku@gmail.com	\N
14	Brian Otieno	ADM014	Grade 7	+254712345614	2026-04-03 15:50:41.658048+00	2026-04-03 15:50:41.658048+00	1	East	Male	2013-02-25	2025-01-08	Robert Otieno	robert.otieno@gmail.com	\N
15	Diana Waweru	ADM015	Grade 9	+254712345615	2026-04-03 15:50:41.658048+00	2026-04-03 15:50:41.658048+00	1	East	Female	2011-11-14	2023-01-09	Miriam Waweru	miriam.waweru@gmail.com	\N
16	Amina Wanjiku Kariuki	ADM016	PP1	0712345101	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	female	2021-03-12	\N	Grace Kariuki	\N	\N
17	Brian Otieno Mwangi	ADM017	PP1	0712345102	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	male	2021-07-05	\N	Peter Mwangi	\N	\N
18	Cynthia Nyambura Gitau	ADM018	PP1	0712345103	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	female	2020-11-22	\N	Mary Gitau	\N	\N
19	David Kamau Njoroge	ADM019	PP1	0712345104	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	male	2021-01-18	\N	James Njoroge	\N	\N
20	Esther Akinyi Ochieng	ADM020	PP1	0712345105	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	female	2020-09-30	\N	Susan Ochieng	\N	\N
21	Felix Waweru Muthoni	ADM021	PP1	0712345106	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	male	2021-05-14	\N	Ann Muthoni	\N	\N
22	Gloria Chebet Kosgei	ADM022	PP1	0712345107	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	female	2020-12-08	\N	Ruth Kosgei	\N	\N
23	Henry Muriuki Ndegwa	ADM023	PP1	0712345108	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	male	2021-04-25	\N	John Ndegwa	\N	\N
24	Irene Wanjiru Maina	ADM024	PP1	0712345109	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	female	2021-02-11	\N	Samuel Maina	\N	\N
25	James Odhiambo Awino	ADM025	PP1	0712345110	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	male	2020-10-17	\N	Alice Awino	\N	\N
26	Kelvin Kipchoge Bett	ADM026	PP1	0712345111	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	male	2021-06-03	\N	Joyce Bett	\N	\N
27	Linda Nyokabi Mwenda	ADM027	PP1	0712345112	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	female	2021-08-19	\N	Isaac Mwenda	\N	\N
28	Michael Kiptoo Rono	ADM028	PP1	0712345113	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	male	2020-08-27	\N	Esther Rono	\N	\N
29	Nancy Wambui Gichuru	ADM029	PP1	0712345114	2026-04-07 09:12:58.247219+00	2026-04-07 09:12:58.247219+00	1	\N	female	2021-09-07	\N	Paul Gichuru	\N	\N
30	Oliver Mutua Mbatha	ADM030	Grade 2	0712345115	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	male	2019-03-22	\N	Hannah Mbatha	\N	\N
31	Patricia Adhiambo Okello	ADM031	Grade 2	0712345116	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	female	2018-11-14	\N	Charles Okello	\N	\N
32	Quentin Njeru Kamau	ADM032	Grade 2	0712345117	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	male	2019-06-08	\N	Gladys Kamau	\N	\N
33	Rachel Wangari Karanja	ADM033	Grade 2	0712345118	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	female	2019-01-30	\N	Daniel Karanja	\N	\N
34	Samuel Kiptanui Yego	ADM034	Grade 2	0712345119	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	male	2018-09-04	\N	Miriam Yego	\N	\N
35	Tabitha Moraa Nyamweya	ADM035	Grade 2	0712345120	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	female	2019-05-16	\N	Robert Nyamweya	\N	\N
36	Ugo Okonkwo Abubakar	ADM036	Grade 2	0712345121	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	male	2018-12-20	\N	Fatuma Abubakar	\N	\N
37	Violet Auma Owino	ADM037	Grade 2	0712345122	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	female	2019-07-11	\N	Moses Owino	\N	\N
38	Walter Mwamba Luvai	ADM038	Grade 2	0712345123	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	male	2019-02-25	\N	Agnes Luvai	\N	\N
39	Xenia Njoki Thuku	ADM039	Grade 2	0712345124	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	female	2018-08-09	\N	Victor Thuku	\N	\N
40	Yusuf Baraka Hassan	ADM040	Grade 2	0712345125	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	male	2019-04-03	\N	Mwanaisha Hassan	\N	\N
41	Zipporah Cherotich Sang	ADM041	Grade 2	0712345126	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	female	2019-10-17	\N	Elijah Sang	\N	\N
42	Aaron Wanjohi Kimani	ADM042	Grade 2	0712345127	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	male	2018-07-28	\N	Catherine Kimani	\N	\N
43	Beatrice Anyango Ouma	ADM043	Grade 2	0712345128	2026-04-07 09:12:58.491173+00	2026-04-07 09:12:58.491173+00	1	\N	female	2019-11-05	\N	Kennedy Ouma	\N	\N
44	Calvin Njuguna Murage	ADM044	Grade 3	0712345129	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	male	2018-02-14	\N	Josephine Murage	\N	\N
45	Diana Mumbi Wachira	ADM045	Grade 3	0712345130	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	female	2017-10-31	\N	Stephen Wachira	\N	\N
46	Ernest Omondi Siaya	ADM046	Grade 3	0712345131	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	male	2018-05-19	\N	Elizabeth Siaya	\N	\N
47	Faith Nashipai Lemayan	ADM047	Grade 3	0712345132	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	female	2017-12-07	\N	Joshua Lemayan	\N	\N
48	George Mureithi Njaramba	ADM048	Grade 3	0712345133	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	male	2018-03-23	\N	Purity Njaramba	\N	\N
49	Hilda Kavata Mutiso	ADM049	Grade 3	0712345134	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	female	2017-09-15	\N	Francis Mutiso	\N	\N
50	Ian Kiprotich Maiyo	ADM050	Grade 3	0712345135	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	male	2018-07-04	\N	Tabitha Maiyo	\N	\N
51	Janet Wanjiru Mumo	ADM051	Grade 3	0712345136	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	female	2017-11-28	\N	Gilbert Mumo	\N	\N
52	Kevin Nzomo Makau	ADM052	Grade 3	0712345137	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	male	2018-01-16	\N	Lydia Makau	\N	\N
53	Lavender Achieng Oduya	ADM053	Grade 3	0712345138	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	female	2017-08-22	\N	Tobias Oduya	\N	\N
54	Martin Wekesa Simiyu	ADM054	Grade 3	0712345139	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	male	2018-04-10	\N	Florence Simiyu	\N	\N
55	Naomi Chepkoech Kiplimo	ADM055	Grade 3	0712345140	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	female	2017-06-30	\N	Edwin Kiplimo	\N	\N
56	Oscar Macharia Mwangi	ADM056	Grade 3	0712345141	2026-04-07 09:12:58.578333+00	2026-04-07 09:12:58.578333+00	1	\N	male	2018-09-01	\N	Peninah Mwangi	\N	\N
57	Pauline Mbithe Musyoka	ADM057	Grade 4	0712345142	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	female	2017-01-20	\N	Geoffrey Musyoka	\N	\N
58	Quincy Baraka Mwenda	ADM058	Grade 4	0712345143	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	male	2016-11-08	\N	Anastasia Mwenda	\N	\N
59	Rose Nyanduko Mogaka	ADM059	Grade 4	0712345144	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	female	2017-04-27	\N	Solomon Mogaka	\N	\N
60	Simon Wambuah Ndirangu	ADM060	Grade 4	0712345145	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	male	2016-09-13	\N	Rhoda Ndirangu	\N	\N
61	Talia Kerubo Onchoke	ADM061	Grade 4	0712345146	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	female	2017-07-05	\N	Barnabas Onchoke	\N	\N
62	Uchenna Okafor Emeka	ADM062	Grade 4	0712345147	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	male	2016-12-21	\N	Ngozi Emeka	\N	\N
63	Vivian Wanjiku Gitau	ADM063	Grade 4	0712345148	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	female	2017-03-09	\N	Timothy Gitau	\N	\N
64	Wilfred Cheruiyot Birech	ADM064	Grade 4	0712345149	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	male	2016-10-17	\N	Veronica Birech	\N	\N
65	Ximena Adhiambo Were	ADM065	Grade 4	0712345150	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	female	2017-06-14	\N	Argwings Were	\N	\N
66	Yolanda Mwikali Nduvi	ADM066	Grade 4	0712345151	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	female	2016-08-30	\N	Michael Nduvi	\N	\N
67	Zachary Ogola Odhiambo	ADM067	Grade 4	0712345152	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	male	2017-02-18	\N	Millicent Odhiambo	\N	\N
68	Alice Chelimo Mutai	ADM068	Grade 4	0712345153	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	female	2016-07-06	\N	Dominic Mutai	\N	\N
69	Bernard Kigen Koech	ADM069	Grade 4	0712345154	2026-04-07 09:12:58.584029+00	2026-04-07 09:12:58.584029+00	1	\N	male	2017-09-22	\N	Sylvia Koech	\N	\N
70	Caroline Nekesa Wafula	ADM070	Grade 5	0712345155	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	female	2016-01-15	\N	Laban Wafula	\N	\N
71	Dennis Maina Kamau	ADM071	Grade 5	0712345156	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	male	2015-10-03	\N	Leah Kamau	\N	\N
72	Eunice Nyaboke Mose	ADM072	Grade 5	0712345157	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	female	2016-04-20	\N	George Mose	\N	\N
73	Francis Oduya Odanga	ADM073	Grade 5	0712345158	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	male	2015-12-09	\N	Priscilla Odanga	\N	\N
74	Gertrude Wairimu Muriuki	ADM074	Grade 5	0712345159	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	female	2016-07-28	\N	Emmanuel Muriuki	\N	\N
75	Harold Kipngetich Yator	ADM075	Grade 5	0712345160	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	male	2015-09-14	\N	Hellena Yator	\N	\N
76	Immaculate Wanjala Masai	ADM076	Grade 5	0712345161	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	female	2016-03-02	\N	Boniface Masai	\N	\N
77	Jeremy Githinji Kamere	ADM077	Grade 5	0712345162	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	male	2015-11-19	\N	Mary Kamere	\N	\N
78	Kephas Otieno Onyango	ADM078	Grade 5	0712345163	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	male	2016-05-07	\N	Doris Onyango	\N	\N
79	Lillian Chebet Bett	ADM079	Grade 5	0712345164	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	female	2015-08-25	\N	Alex Bett	\N	\N
80	Moses Mwangi Thuo	ADM080	Grade 5	0712345165	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	male	2016-02-11	\N	Penina Thuo	\N	\N
81	Norah Atieno Ager	ADM081	Grade 5	0712345166	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	female	2015-07-17	\N	Collins Ager	\N	\N
82	Patrick Muchangi Njiru	ADM082	Grade 5	0712345167	2026-04-07 09:12:58.588119+00	2026-04-07 09:12:58.588119+00	1	\N	male	2016-10-30	\N	Winnie Njiru	\N	\N
83	Queeneth Njeri Kibugi	ADM083	Grade 6	0712345168	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	female	2015-01-08	\N	Alfred Kibugi	\N	\N
84	Richard Muthui Kiema	ADM084	Grade 6	0712345169	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	male	2014-11-24	\N	Judith Kiema	\N	\N
85	Stella Wangari Ndungu	ADM085	Grade 6	0712345170	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	female	2015-04-13	\N	Benjamin Ndungu	\N	\N
86	Teresiah Anyango Okello	ADM086	Grade 6	0712345171	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	female	2014-09-29	\N	Christopher Okello	\N	\N
87	Ukur Abdi Duba	ADM087	Grade 6	0712345172	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	male	2015-07-16	\N	Sahara Duba	\N	\N
88	Valentine Muthoka Muli	ADM088	Grade 6	0712345173	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	female	2014-12-04	\N	Anthony Muli	\N	\N
89	Wilkister Atieno Obiero	ADM089	Grade 6	0712345174	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	female	2015-03-21	\N	Nicholas Obiero	\N	\N
90	Xavier Kirui Chepngetich	ADM090	Grade 6	0712345175	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	male	2014-10-07	\N	Charity Chepngetich	\N	\N
91	Yvonne Wambui Gachoka	ADM091	Grade 6	0712345176	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	female	2015-06-18	\N	Martin Gachoka	\N	\N
92	Zack Nyamari Ondieki	ADM092	Grade 6	0712345177	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	male	2014-08-14	\N	Patricia Ondieki	\N	\N
93	Abby Kerubo Maombi	ADM093	Grade 6	0712345178	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	female	2015-02-27	\N	Wilson Maombi	\N	\N
94	Benard Owino Jalango	ADM094	Grade 6	0712345179	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	male	2014-07-03	\N	Rosemary Jalango	\N	\N
95	Christine Wanjiku Nyoro	ADM095	Grade 6	0712345180	2026-04-07 09:12:58.592149+00	2026-04-07 09:12:58.592149+00	1	\N	female	2015-09-10	\N	Henry Nyoro	\N	\N
96	Dan Kipkorir Ngetuny	ADM096	Grade 7	0712345181	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	male	2014-01-26	\N	Judith Ngetuny	\N	\N
97	Edna Achola Opiyo	ADM097	Grade 7	0712345182	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	female	2013-11-12	\N	Evans Opiyo	\N	\N
98	Fred Mbithi Muema	ADM098	Grade 7	0712345183	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	male	2014-04-30	\N	Tabitha Muema	\N	\N
99	Grace Wangeci Wanjiku	ADM099	Grade 7	0712345184	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	female	2013-09-18	\N	Michael Wanjiku	\N	\N
100	Hassan Abdikadir Omar	ADM100	Grade 7	0712345185	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	male	2014-07-07	\N	Fatuma Omar	\N	\N
101	Ivy Cherotich Tanui	ADM101	Grade 7	0712345186	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	female	2013-12-23	\N	Leonard Tanui	\N	\N
102	Joel Otieno Omondi	ADM102	Grade 7	0712345187	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	male	2014-03-11	\N	Margaret Omondi	\N	\N
103	Karis Njeri Kairu	ADM103	Grade 7	0712345188	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	female	2013-10-27	\N	Isaac Kairu	\N	\N
104	Linet Akoyo Misati	ADM104	Grade 7	0712345189	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	female	2014-06-15	\N	Solomon Misati	\N	\N
105	Mark Waweru Ngugi	ADM105	Grade 7	0712345190	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	male	2013-08-03	\N	Caroline Ngugi	\N	\N
106	Nelly Chepkirui Koros	ADM106	Grade 7	0712345191	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	female	2014-02-19	\N	Phillip Koros	\N	\N
107	Owen Muga Odero	ADM107	Grade 7	0712345192	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	male	2013-07-08	\N	Agatha Odero	\N	\N
108	Penina Wanjiku Njama	ADM108	Grade 7	0712345193	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	female	2014-10-24	\N	Daniel Njama	\N	\N
109	Quinn Marube Moseti	ADM109	Grade 7	0712345194	2026-04-07 09:12:58.595311+00	2026-04-07 09:12:58.595311+00	1	\N	male	2013-06-12	\N	Eunice Moseti	\N	\N
110	Ruth Auma Oluoch	ADM110	Grade 9	0712345195	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	female	2012-01-19	\N	George Oluoch	\N	\N
111	Steve Nderu Kamau	ADM111	Grade 9	0712345196	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	male	2011-10-07	\N	Beatrice Kamau	\N	\N
112	Tina Wanjiku Warui	ADM112	Grade 9	0712345197	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	female	2012-04-24	\N	Jacob Warui	\N	\N
113	Umar Farouk Mwana	ADM113	Grade 9	0712345198	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	male	2011-12-10	\N	Saida Mwana	\N	\N
114	Vera Moraa Ombati	ADM114	Grade 9	0712345199	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	female	2012-07-28	\N	Richard Ombati	\N	\N
115	Walter Kiplimo Ruto	ADM115	Grade 9	0712345200	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	male	2011-09-15	\N	Hellen Ruto	\N	\N
116	Xolile Adhiambo Kali	ADM116	Grade 9	0712345201	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	female	2012-03-03	\N	Francis Kali	\N	\N
117	Yasmin Wanjiku Gicheru	ADM117	Grade 9	0712345202	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	female	2011-11-20	\N	Peter Gicheru	\N	\N
118	Zuberi Njoroge Kariuki	ADM118	Grade 9	0712345203	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	male	2012-06-08	\N	Alice Kariuki	\N	\N
119	Abdirahman Hassan Duale	ADM119	Grade 9	0712345204	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	male	2011-08-26	\N	Maryam Duale	\N	\N
120	Brenda Njeri Githuku	ADM120	Grade 9	0712345205	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	female	2012-02-13	\N	Samuel Githuku	\N	\N
121	Collins Omondi Sore	ADM121	Grade 9	0712345206	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	male	2011-07-01	\N	Lilian Sore	\N	\N
122	Dorothy Chepkemoi Korir	ADM122	Grade 9	0712345207	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	female	2012-09-17	\N	Edwin Korir	\N	\N
123	Elias Muriithi Kagwi	ADM123	Grade 9	0712345208	2026-04-07 09:12:58.599585+00	2026-04-07 09:12:58.599585+00	1	\N	male	2011-06-05	\N	Mercy Kagwi	\N	\N
124	Fiona Wangari Muhoro	ADM124	Grade 10	0712345209	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	female	2011-01-23	\N	Ronald Muhoro	\N	\N
125	Gerald Kiplagat Rotich	ADM125	Grade 10	0712345210	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	male	2010-10-11	\N	Eunice Rotich	\N	\N
126	Harriet Nduku Ndambuki	ADM126	Grade 10	0712345211	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	female	2011-04-29	\N	Charles Ndambuki	\N	\N
127	Isaac Wafula Namukoya	ADM127	Grade 10	0712345212	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	male	2010-12-15	\N	Agnes Namukoya	\N	\N
128	Jacinta Muthoki Musau	ADM128	Grade 10	0712345213	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	female	2011-07-02	\N	David Musau	\N	\N
129	Karimi Nkatha Gitonga	ADM129	Grade 10	0712345214	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	female	2010-09-18	\N	Godfrey Gitonga	\N	\N
130	Loise Wanjiku Muchiri	ADM130	Grade 10	0712345215	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	female	2011-03-06	\N	James Muchiri	\N	\N
131	Mwenda Nthambi Mbuvi	ADM131	Grade 10	0712345216	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	male	2010-11-22	\N	Miriam Mbuvi	\N	\N
132	Nicholas Ombara Nyakundi	ADM132	Grade 10	0712345217	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	male	2011-06-10	\N	Caroline Nyakundi	\N	\N
133	Olive Akoth Odundo	ADM133	Grade 10	0712345218	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	female	2010-08-28	\N	Eric Odundo	\N	\N
134	Peter Kiprono Chebet	ADM134	Grade 10	0712345219	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	male	2011-02-14	\N	Sarah Chebet	\N	\N
135	Queen Akinyi Oketch	ADM135	Grade 10	0712345220	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	female	2010-07-03	\N	Victor Oketch	\N	\N
136	Robert Njoku Mwamba	ADM136	Grade 10	0712345221	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	male	2011-09-20	\N	Peris Mwamba	\N	\N
137	Sandra Mbithe Kioko	ADM137	Grade 10	0712345222	2026-04-07 09:12:58.603541+00	2026-04-07 09:12:58.603541+00	1	\N	female	2010-06-08	\N	Joseph Kioko	\N	\N
138	Thomas Kimani Mwenda	ADM138	Grade 11	0712345223	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	male	2010-01-17	\N	Veronica Mwenda	\N	\N
139	Ursula Njeri Mwangi	ADM139	Grade 11	0712345224	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	female	2009-10-05	\N	Peter Mwangi	\N	\N
140	Victor Ochieng Odero	ADM140	Grade 11	0712345225	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	male	2010-04-22	\N	Grace Odero	\N	\N
141	Winnie Wambui Kamau	ADM141	Grade 11	0712345226	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	female	2009-12-08	\N	John Kamau	\N	\N
142	Xander Kipkemboi Chemwot	ADM142	Grade 11	0712345227	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	male	2010-07-16	\N	Mary Chemwot	\N	\N
143	Yvette Moraa Ondieki	ADM143	Grade 11	0712345228	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	female	2009-09-02	\N	Tom Ondieki	\N	\N
144	Zaid Abdilatif Wako	ADM144	Grade 11	0712345229	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	male	2010-03-20	\N	Halima Wako	\N	\N
145	Aisha Nyokabi Kiragu	ADM145	Grade 11	0712345230	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	female	2009-11-14	\N	Daniel Kiragu	\N	\N
146	Brian Muthee Nganga	ADM146	Grade 11	0712345231	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	male	2010-06-01	\N	Esther Nganga	\N	\N
147	Charity Wanjiku Ndirangu	ADM147	Grade 11	0712345232	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	female	2009-08-17	\N	Robert Ndirangu	\N	\N
148	David Muasya Mwanzia	ADM148	Grade 11	0712345233	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	male	2010-02-05	\N	Lucy Mwanzia	\N	\N
149	Edith Kerubo Manga	ADM149	Grade 11	0712345234	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	female	2009-07-23	\N	Philip Manga	\N	\N
150	Fabian Otieno Awour	ADM150	Grade 11	0712345235	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	male	2010-09-10	\N	Pauline Awour	\N	\N
151	Gata Yusuf Wario	ADM151	Grade 11	0712345236	2026-04-07 09:12:58.607158+00	2026-04-07 09:12:58.607158+00	1	\N	male	2009-06-28	\N	Amina Wario	\N	\N
152	Hannah Chebet Kibet	ADM152	Grade 12	0712345237	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	female	2009-01-15	\N	Paul Kibet	\N	\N
153	Ivan Kiptoo Mutai	ADM153	Grade 12	0712345238	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	male	2008-10-03	\N	Dorcas Mutai	\N	\N
154	Josephine Wanjiru Mugo	ADM154	Grade 12	0712345239	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	female	2009-04-20	\N	George Mugo	\N	\N
155	Kenneth Njenga Kariuki	ADM155	Grade 12	0712345240	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	male	2008-12-07	\N	Tabitha Kariuki	\N	\N
156	Lydia Auma Were	ADM156	Grade 12	0712345241	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	female	2009-07-25	\N	Nicholas Were	\N	\N
157	Michael Koech Cheruiyot	ADM157	Grade 12	0712345242	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	male	2008-09-11	\N	Patricia Cheruiyot	\N	\N
158	Naomi Wanjiku Gakuo	ADM158	Grade 12	0712345243	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	female	2009-03-28	\N	Stephen Gakuo	\N	\N
159	Obadia Owino Sudi	ADM159	Grade 12	0712345244	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	male	2008-11-14	\N	Millicent Sudi	\N	\N
160	Pamela Nekesa Simiyu	ADM160	Grade 12	0712345245	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	female	2009-06-01	\N	Timothy Simiyu	\N	\N
161	Raphael Ndege Momanyi	ADM161	Grade 12	0712345246	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	male	2008-08-18	\N	Rose Momanyi	\N	\N
162	Sharon Wangari Maina	ADM162	Grade 12	0712345247	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	female	2009-02-05	\N	Moses Maina	\N	\N
163	Troy Kibe Gachanja	ADM163	Grade 12	0712345248	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	male	2008-07-24	\N	Francisca Gachanja	\N	\N
164	Una Awuor Odhiambo	ADM164	Grade 12	0712345249	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	female	2009-09-11	\N	Silas Odhiambo	\N	\N
165	Vivian Njeri Mwangi	ADM165	Grade 12	0712345250	2026-04-07 09:12:58.610669+00	2026-04-07 09:12:58.610669+00	1	\N	female	2008-06-30	\N	George Mwangi	\N	\N
166	Amina Wanjiku	ADM2024001	Grade 1	070000002	2026-04-07 18:38:41.909431+00	2026-04-07 18:38:41.909431+00	1	A	female	2020-12-28	2024-01-10	Parent of Amina Wanjiku	parent.adm2024001@mail.com	\N
167	Brian Kamau	ADM2024002	Grade 1	070000003	2026-04-07 18:38:42.015923+00	2026-04-07 18:38:42.015923+00	1	B	female	2020-08-26	2024-01-10	Parent of Brian Kamau	parent.adm2024002@mail.com	\N
168	Cynthia Akinyi	ADM2024003	Grade 1	070000004	2026-04-07 18:38:42.198985+00	2026-04-07 18:38:42.198985+00	1	B	female	2020-03-22	2024-01-10	Parent of Cynthia Akinyi	parent.adm2024003@mail.com	\N
169	David Njoroge	ADM2024004	Grade 1	070000005	2026-04-07 18:38:42.304459+00	2026-04-07 18:38:42.304459+00	1	B	female	2020-08-14	2024-01-10	Parent of David Njoroge	parent.adm2024004@mail.com	\N
170	Elizabeth Otieno	ADM2024005	Grade 1	070000006	2026-04-07 18:38:42.397934+00	2026-04-07 18:38:42.397934+00	1	B	female	2020-10-09	2024-01-10	Parent of Elizabeth Otieno	parent.adm2024005@mail.com	\N
171	Francis Mwangi	ADM2024006	Grade 1	070000007	2026-04-07 18:38:42.502246+00	2026-04-07 18:38:42.502246+00	1	B	male	2020-03-17	2024-01-10	Parent of Francis Mwangi	parent.adm2024006@mail.com	\N
172	Grace Chebet	ADM2024007	Grade 1	070000008	2026-04-07 18:38:42.603786+00	2026-04-07 18:38:42.603786+00	1	A	male	2020-07-13	2024-01-10	Parent of Grace Chebet	parent.adm2024007@mail.com	\N
173	Henry Odhiambo	ADM2024008	Grade 1	070000009	2026-04-07 18:38:42.705472+00	2026-04-07 18:38:42.705472+00	1	B	male	2020-11-19	2024-01-10	Parent of Henry Odhiambo	parent.adm2024008@mail.com	\N
174	Isabella Ndung'u	ADM2024009	Grade 1	070000010	2026-04-07 18:38:42.802371+00	2026-04-07 18:38:42.802371+00	1	A	male	2020-09-19	2024-01-10	Parent of Isabella Ndung'u	parent.adm2024009@mail.com	\N
175	James Kariuki	ADM2024010	Grade 1	070000011	2026-04-07 18:38:42.90644+00	2026-04-07 18:38:42.90644+00	1	B	male	2020-11-28	2024-01-10	Parent of James Kariuki	parent.adm2024010@mail.com	\N
176	Karin Mutua	ADM2024011	Grade 1	070000012	2026-04-07 18:38:43.007985+00	2026-04-07 18:38:43.007985+00	1	A	female	2020-08-11	2024-01-10	Parent of Karin Mutua	parent.adm2024011@mail.com	\N
177	Lilian Adhiambo	ADM2024012	Grade 1	070000013	2026-04-07 18:38:43.114776+00	2026-04-07 18:38:43.114776+00	1	B	male	2020-10-06	2024-01-10	Parent of Lilian Adhiambo	parent.adm2024012@mail.com	\N
178	Michael Gitahi	ADM2024013	Grade 1	070000014	2026-04-07 18:38:43.251404+00	2026-04-07 18:38:43.251404+00	1	A	female	2020-05-05	2024-01-10	Parent of Michael Gitahi	parent.adm2024013@mail.com	\N
179	Nancy Wairimu	ADM2024014	Grade 1	070000015	2026-04-07 18:38:43.340234+00	2026-04-07 18:38:43.340234+00	1	A	male	2020-10-26	2024-01-10	Parent of Nancy Wairimu	parent.adm2024014@mail.com	\N
180	Oscar Maina	ADM2024015	Grade 1	070000016	2026-04-07 18:38:43.452201+00	2026-04-07 18:38:43.452201+00	1	A	female	2020-06-08	2024-01-10	Parent of Oscar Maina	parent.adm2024015@mail.com	\N
181	Ivan Ogot	ADM2024106	Grade 8	070000107	2026-04-07 18:38:43.567634+00	2026-04-07 18:38:43.567634+00	1	B	male	2013-05-26	2024-01-10	Parent of Ivan Ogot	parent.adm2024106@mail.com	\N
182	Judith Ronoh	ADM2024107	Grade 8	070000108	2026-04-07 18:38:43.693641+00	2026-04-07 18:38:43.693641+00	1	B	male	2013-05-28	2024-01-10	Parent of Judith Ronoh	parent.adm2024107@mail.com	\N
183	Kobus Kiprotich	ADM2024108	Grade 8	070000109	2026-04-07 18:38:43.793605+00	2026-04-07 18:38:43.793605+00	1	A	male	2013-03-07	2024-01-10	Parent of Kobus Kiprotich	parent.adm2024108@mail.com	\N
184	Leah Cheptanui	ADM2024109	Grade 8	070000110	2026-04-07 18:38:43.898619+00	2026-04-07 18:38:43.898619+00	1	B	female	2013-01-04	2024-01-10	Parent of Leah Cheptanui	parent.adm2024109@mail.com	\N
185	Maureen Njoki	ADM2024110	Grade 8	070000111	2026-04-07 18:38:44.004032+00	2026-04-07 18:38:44.004032+00	1	A	female	2013-07-02	2024-01-10	Parent of Maureen Njoki	parent.adm2024110@mail.com	\N
186	Nathan Ochieng	ADM2024111	Grade 8	070000112	2026-04-07 18:38:44.114442+00	2026-04-07 18:38:44.114442+00	1	A	female	2013-06-02	2024-01-10	Parent of Nathan Ochieng	parent.adm2024111@mail.com	\N
187	Olivia Chebet	ADM2024112	Grade 8	070000113	2026-04-07 18:38:44.212603+00	2026-04-07 18:38:44.212603+00	1	A	male	2013-05-02	2024-01-10	Parent of Olivia Chebet	parent.adm2024112@mail.com	\N
188	Philip Waweru	ADM2024113	Grade 8	070000114	2026-04-07 18:38:44.313567+00	2026-04-07 18:38:44.313567+00	1	A	female	2013-10-04	2024-01-10	Parent of Philip Waweru	parent.adm2024113@mail.com	\N
189	Rose Cheptoo	ADM2024114	Grade 8	070000115	2026-04-07 18:38:44.413451+00	2026-04-07 18:38:44.413451+00	1	B	male	2013-06-27	2024-01-10	Parent of Rose Cheptoo	parent.adm2024114@mail.com	\N
190	Steve Karanja	ADM2024115	Grade 8	070000116	2026-04-07 18:38:44.512604+00	2026-04-07 18:38:44.512604+00	1	A	male	2013-08-06	2024-01-10	Parent of Steve Karanja	parent.adm2024115@mail.com	\N
191	Tabitha Mwangi	ADM2024116	Grade 8	070000117	2026-04-07 18:38:44.612379+00	2026-04-07 18:38:44.612379+00	1	B	female	2013-08-02	2024-01-10	Parent of Tabitha Mwangi	parent.adm2024116@mail.com	\N
192	Umar Juma	ADM2024117	Grade 8	070000118	2026-04-07 18:38:44.714185+00	2026-04-07 18:38:44.714185+00	1	B	female	2013-08-25	2024-01-10	Parent of Umar Juma	parent.adm2024117@mail.com	\N
193	Vivian Cheruiyot	ADM2024118	Grade 8	070000119	2026-04-07 18:38:44.810708+00	2026-04-07 18:38:44.810708+00	1	A	male	2013-11-16	2024-01-10	Parent of Vivian Cheruiyot	parent.adm2024118@mail.com	\N
194	Wellington Sigei	ADM2024119	Grade 8	070000120	2026-04-07 18:38:44.916215+00	2026-04-07 18:38:44.916215+00	1	A	male	2013-06-22	2024-01-10	Parent of Wellington Sigei	parent.adm2024119@mail.com	\N
195	Ximena Mwaka	ADM2024120	Grade 8	070000121	2026-04-07 18:38:45.025208+00	2026-04-07 18:38:45.025208+00	1	A	male	2013-02-22	2024-01-10	Parent of Ximena Mwaka	parent.adm2024120@mail.com	\N
\.


--
-- Data for Name: subjects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.subjects (id, school_id, name, code, class, created_at, category) FROM stdin;
4	1	Literacy Activities	LIT	Lower Primary	2026-04-03 15:01:20.417848+00	core
5	1	Kiswahili Activities	KISA	Lower Primary	2026-04-03 15:01:20.417848+00	core
6	1	Mathematical Activities	MTHA	Lower Primary	2026-04-03 15:01:20.417848+00	core
7	1	Environmental Activities	ENV	Lower Primary	2026-04-03 15:01:20.417848+00	core
8	1	Hygiene & Nutrition	HYG	Lower Primary	2026-04-03 15:01:20.417848+00	core
9	1	Religious Education	RE	Lower Primary	2026-04-03 15:01:20.417848+00	core
10	1	Movement & Creative Activities	MCA	Lower Primary	2026-04-03 15:01:20.417848+00	core
11	1	English	ENG	Upper Primary	2026-04-03 15:01:20.424643+00	core
12	1	Kiswahili	KIS	Upper Primary	2026-04-03 15:01:20.424643+00	core
13	1	Mathematics	MATH	Upper Primary	2026-04-03 15:01:20.424643+00	core
14	1	Science & Technology	SCI	Upper Primary	2026-04-03 15:01:20.424643+00	core
15	1	Social Studies	SST	Upper Primary	2026-04-03 15:01:20.424643+00	core
16	1	Agriculture	AGR	Upper Primary	2026-04-03 15:01:20.424643+00	core
17	1	Religious Education	RE	Upper Primary	2026-04-03 15:01:20.424643+00	core
18	1	Creative Arts	CRT	Upper Primary	2026-04-03 15:01:20.424643+00	optional
19	1	Physical & Health Education	PHE	Upper Primary	2026-04-03 15:01:20.424643+00	optional
20	1	English	ENG	Junior Secondary	2026-04-03 15:01:20.42889+00	core
21	1	Kiswahili	KIS	Junior Secondary	2026-04-03 15:01:20.42889+00	core
22	1	Mathematics	MATH	Junior Secondary	2026-04-03 15:01:20.42889+00	core
23	1	Integrated Science	ISCI	Junior Secondary	2026-04-03 15:01:20.42889+00	core
24	1	Social Studies	SST	Junior Secondary	2026-04-03 15:01:20.42889+00	core
25	1	Pre-Technical & Pre-Career Education	PTE	Junior Secondary	2026-04-03 15:01:20.42889+00	core
26	1	Religious Education	RE	Junior Secondary	2026-04-03 15:01:20.42889+00	core
27	1	Business Studies	BST	Junior Secondary	2026-04-03 15:01:20.42889+00	optional
28	1	Agriculture	AGR	Junior Secondary	2026-04-03 15:01:20.42889+00	optional
29	1	Computer Science	CS	Junior Secondary	2026-04-03 15:01:20.42889+00	optional
30	1	Home Science	HS	Junior Secondary	2026-04-03 15:01:20.42889+00	optional
31	1	Visual Arts	VA	Junior Secondary	2026-04-03 15:01:20.42889+00	optional
32	1	Performing Arts	PA	Junior Secondary	2026-04-03 15:01:20.42889+00	optional
33	1	Foreign Languages	FL	Junior Secondary	2026-04-03 15:01:20.42889+00	optional
34	1	English	ENG	Senior Secondary	2026-04-03 15:27:54.794279+00	core
35	1	Kiswahili	KIS	Senior Secondary	2026-04-03 15:27:54.794279+00	core
36	1	Mathematics	MATH	Senior Secondary	2026-04-03 15:27:54.794279+00	core
37	1	Physical Education	PE	Senior Secondary	2026-04-03 15:27:54.794279+00	core
38	1	Physics	PHY	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
39	1	Chemistry	CHEM	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
40	1	Biology	BIO	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
41	1	Computer Science	CS	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
42	1	Agriculture	AGR	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
43	1	History & Government	HG	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
44	1	Geography	GEO	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
45	1	Business Studies	BST	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
46	1	Religious Education	RE	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
47	1	Visual Arts	VA	Senior Secondary	2026-04-03 15:27:54.794279+00	optional
48	1	Mathematics	MAT	\N	2026-04-07 18:38:41.649951+00	core
49	1	CRE/IRE	CRE	\N	2026-04-07 18:38:41.660983+00	core
50	1	Art & Craft	ART	\N	2026-04-07 18:38:41.665998+00	optional
51	1	Music	MUS	\N	2026-04-07 18:38:41.66982+00	optional
52	1	Home Science	HSC	\N	2026-04-07 18:38:41.673241+00	optional
53	1	Computer Studies	CST	\N	2026-04-07 18:38:41.676241+00	optional
54	1	Chemistry	CHE	\N	2026-04-07 18:38:41.681152+00	core
55	1	History	HIS	\N	2026-04-07 18:38:41.685559+00	core
\.


--
-- Data for Name: timetable; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.timetable (id, school_id, staff_id, subject_id, class, day_of_week, start_time, end_time, room, created_at, updated_at) FROM stdin;
\.


--
-- Name: academic_years_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.academic_years_id_seq', 6, true);


--
-- Name: activity_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.activity_log_id_seq', 1, false);


--
-- Name: admins_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admins_id_seq', 1, true);


--
-- Name: announcements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.announcements_id_seq', 1, false);


--
-- Name: assignments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.assignments_id_seq', 1, false);


--
-- Name: attendance_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.attendance_id_seq', 840, true);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 28, true);


--
-- Name: fee_structures_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.fee_structures_id_seq', 6, true);


--
-- Name: grades_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.grades_id_seq', 576, true);


--
-- Name: invoices_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.invoices_id_seq', 207, true);


--
-- Name: mpesa_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.mpesa_transactions_id_seq', 1, false);


--
-- Name: parents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.parents_id_seq', 30, true);


--
-- Name: payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payments_id_seq', 62, true);


--
-- Name: schools_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.schools_id_seq', 1, true);


--
-- Name: sms_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.sms_logs_id_seq', 1, true);


--
-- Name: staff_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.staff_id_seq', 28, true);


--
-- Name: staff_invite_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.staff_invite_tokens_id_seq', 2, true);


--
-- Name: student_accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.student_accounts_id_seq', 30, true);


--
-- Name: student_documents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.student_documents_id_seq', 1, false);


--
-- Name: students_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.students_id_seq', 195, true);


--
-- Name: subjects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.subjects_id_seq', 55, true);


--
-- Name: timetable_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.timetable_id_seq', 1, false);


--
-- Name: academic_years academic_years_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.academic_years
    ADD CONSTRAINT academic_years_pkey PRIMARY KEY (id);


--
-- Name: activity_log activity_log_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_log
    ADD CONSTRAINT activity_log_pkey PRIMARY KEY (id);


--
-- Name: admins admins_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admins
    ADD CONSTRAINT admins_email_unique UNIQUE (email);


--
-- Name: admins admins_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admins
    ADD CONSTRAINT admins_pkey PRIMARY KEY (id);


--
-- Name: announcements announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);


--
-- Name: assignments assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_pkey PRIMARY KEY (id);


--
-- Name: attendance attendance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: fee_structures fee_structures_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_structures
    ADD CONSTRAINT fee_structures_pkey PRIMARY KEY (id);


--
-- Name: grades grades_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.grades
    ADD CONSTRAINT grades_pkey PRIMARY KEY (id);


--
-- Name: invoices invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_pkey PRIMARY KEY (id);


--
-- Name: mpesa_transactions mpesa_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mpesa_transactions
    ADD CONSTRAINT mpesa_transactions_pkey PRIMARY KEY (id);


--
-- Name: parents parents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parents
    ADD CONSTRAINT parents_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: payments payments_transaction_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_transaction_id_unique UNIQUE (transaction_id);


--
-- Name: schools schools_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schools
    ADD CONSTRAINT schools_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (sid);


--
-- Name: sms_logs sms_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_logs
    ADD CONSTRAINT sms_logs_pkey PRIMARY KEY (id);


--
-- Name: staff_invite_tokens staff_invite_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_invite_tokens
    ADD CONSTRAINT staff_invite_tokens_pkey PRIMARY KEY (id);


--
-- Name: staff_invite_tokens staff_invite_tokens_token_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_invite_tokens
    ADD CONSTRAINT staff_invite_tokens_token_key UNIQUE (token);


--
-- Name: staff staff_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT staff_pkey PRIMARY KEY (id);


--
-- Name: student_accounts student_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_accounts
    ADD CONSTRAINT student_accounts_pkey PRIMARY KEY (id);


--
-- Name: student_documents student_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_documents
    ADD CONSTRAINT student_documents_pkey PRIMARY KEY (id);


--
-- Name: student_parents student_parents_student_id_parent_id_pk; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_parents
    ADD CONSTRAINT student_parents_student_id_parent_id_pk PRIMARY KEY (student_id, parent_id);


--
-- Name: students students_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (id);


--
-- Name: subjects subjects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subjects
    ADD CONSTRAINT subjects_pkey PRIMARY KEY (id);


--
-- Name: timetable timetable_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.timetable
    ADD CONSTRAINT timetable_pkey PRIMARY KEY (id);


--
-- Name: IDX_session_expire; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_session_expire" ON public.session USING btree (expire);


--
-- Name: activity_log_created_at_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX activity_log_created_at_idx ON public.activity_log USING btree (created_at DESC);


--
-- Name: activity_log_school_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX activity_log_school_id_idx ON public.activity_log USING btree (school_id);


--
-- Name: attendance_school_student_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX attendance_school_student_date ON public.attendance USING btree (school_id, student_id, date);


--
-- Name: invite_tokens_staff_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX invite_tokens_staff_id ON public.staff_invite_tokens USING btree (staff_id);


--
-- Name: academic_years academic_years_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.academic_years
    ADD CONSTRAINT academic_years_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: activity_log activity_log_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_log
    ADD CONSTRAINT activity_log_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: admins admins_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admins
    ADD CONSTRAINT admins_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: announcements announcements_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: assignments assignments_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: assignments assignments_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: assignments assignments_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id) ON DELETE SET NULL;


--
-- Name: attendance attendance_marked_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_marked_by_fkey FOREIGN KEY (marked_by) REFERENCES public.staff(id) ON DELETE SET NULL;


--
-- Name: attendance attendance_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: attendance attendance_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: audit_logs audit_logs_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: fee_structures fee_structures_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_structures
    ADD CONSTRAINT fee_structures_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: grades grades_academic_year_id_academic_years_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.grades
    ADD CONSTRAINT grades_academic_year_id_academic_years_id_fk FOREIGN KEY (academic_year_id) REFERENCES public.academic_years(id) ON DELETE CASCADE;


--
-- Name: grades grades_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.grades
    ADD CONSTRAINT grades_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: grades grades_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.grades
    ADD CONSTRAINT grades_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: grades grades_subject_id_subjects_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.grades
    ADD CONSTRAINT grades_subject_id_subjects_id_fk FOREIGN KEY (subject_id) REFERENCES public.subjects(id) ON DELETE CASCADE;


--
-- Name: invoices invoices_fee_structure_id_fee_structures_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_fee_structure_id_fee_structures_id_fk FOREIGN KEY (fee_structure_id) REFERENCES public.fee_structures(id) ON DELETE CASCADE;


--
-- Name: invoices invoices_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: mpesa_transactions mpesa_transactions_invoice_id_invoices_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mpesa_transactions
    ADD CONSTRAINT mpesa_transactions_invoice_id_invoices_id_fk FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE SET NULL;


--
-- Name: mpesa_transactions mpesa_transactions_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mpesa_transactions
    ADD CONSTRAINT mpesa_transactions_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: parents parents_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parents
    ADD CONSTRAINT parents_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: payments payments_invoice_id_invoices_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_invoice_id_invoices_id_fk FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE CASCADE;


--
-- Name: payments payments_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: sms_logs sms_logs_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_logs
    ADD CONSTRAINT sms_logs_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: staff_invite_tokens staff_invite_tokens_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff_invite_tokens
    ADD CONSTRAINT staff_invite_tokens_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: staff staff_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT staff_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: student_accounts student_accounts_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_accounts
    ADD CONSTRAINT student_accounts_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: student_accounts student_accounts_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_accounts
    ADD CONSTRAINT student_accounts_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: student_documents student_documents_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_documents
    ADD CONSTRAINT student_documents_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: student_documents student_documents_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_documents
    ADD CONSTRAINT student_documents_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: student_parents student_parents_parent_id_parents_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_parents
    ADD CONSTRAINT student_parents_parent_id_parents_id_fk FOREIGN KEY (parent_id) REFERENCES public.parents(id) ON DELETE CASCADE;


--
-- Name: student_parents student_parents_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_parents
    ADD CONSTRAINT student_parents_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: students students_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: subjects subjects_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subjects
    ADD CONSTRAINT subjects_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: timetable timetable_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.timetable
    ADD CONSTRAINT timetable_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: timetable timetable_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.timetable
    ADD CONSTRAINT timetable_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE SET NULL;


--
-- Name: timetable timetable_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.timetable
    ADD CONSTRAINT timetable_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id) ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict 7Gqmd5PnTkRvOCDAZbUl2bZ4bVIU5xCRelWzvb5wpOEILacQgZ6VQjAyf58YONy

