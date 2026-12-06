# Even Realities G2 Webflasher

A browser-based analyzer, combined Case + Smart Glasses recovery-backup
utility, and guarded charging-case recovery console for the Even Realities G2.

The webflasher communicates directly with the case through Web Serial or its
CH340-specific WebUSB transport. Device communication and firmware validation
happen locally in the browser. Case data and uploaded firmware files are not
sent to a server unless the person explicitly starts a consent-gated remote
support session.

Production deployment:
[webflasher.sybilsight.com](https://webflasher.sybilsight.com/)

## What it supports

- Connects to the retail case's WCH CH340/CH341 USB Serial interface
  (`1A86:7523`).
- Implements the reviewed CH340 control/bulk protocol directly over WebUSB,
  including 1-Mbaud 8N1 application framing, 115200-baud 8E1 STM32 framing,
  and DTR/RTS boot selection.
- Reports case firmware, exposed identifiers, battery and charging telemetry,
  lid state, USB state, glasses presence, temperature, and scalar case state.
- Separates Analyze into Charging Case, Smart Glasses, and Shell & Evidence
  views. The glasses pass captures version, hardware revision, battery,
  voltage, checksum-valid raw frames, and per-route transport/restoration
  proof for both temples.
- Downloads a structured local analytics report containing the case factory
  shell transcript, allowlisted `DEA0`/`DEA2`/`DEA3`/`DEA4` query meanings,
  left/right temple frames, recovery eligibility, and the hardware-validated
  transfer record.
- Identifies the STM32 ROM bootloader, option-byte configuration, active
  physical bank, fallback physical bank, and the firmware visible in each bank.
- Downloads one combined recovery set containing a complete 512 KiB case
  flash backup, the 128-byte case option block, checksum-validated identity
  snapshots from both seated temples, and each route's matching digest-pinned
  archived official Smart Glasses firmware bundle. A split-version pair — the usual remnant of an
  interrupted cross-version update — is backed up with per-route bundles
  rather than refused, and a version absent from the archive is recorded as an
  explicit omission while the live snapshots are still captured.
- Accepts official five- or six-component `EVENOTA` bundles, wrapped
  `firmware_box.bin` components, and validated raw case images.
- Offers 17 archived official G2 releases and one current SybilSight CFW:
  **230.87**, based on stock **2.3.0.24**, with keyboard relay restored.
  The bundle is hash-pinned and offline-reviewed; hardware validation is pending.
- Validates the Apollo main application's independent preamble, CRC-32, target
  region, installed-image boundary, and vector.
- Stages case firmware in the inactive bank and verifies a byte-for-byte
  readback before activation is available.
- Uses the traced stock `B0` command to reset both seated temples, closes the
  reset-confirmation console, then retries fresh Case sessions until their
  links and presence telemetry return.
- Runs the exact reviewed, read-only USB-to-pogo SRAM bridge for left/right
  temple status or firmware/hardware version, with retained transport and
  YHM-restoration proof.
- Computes the recovered `0x52...0x55` pogo OTA record plan for every
  component in a selected official bundle without emitting any OTA command,
  and explicitly marks the Apollo bootloader as omitted.
- Transfers only a pinned official Apollo-main payload to a selected running
  temple through the hardware-validated volatile case-USB bridge.
  The browser requires fresh presence telemetry, independent bundle/main/
  bridge trust pins, explicit risk confirmations, exact per-record replies,
  postflight liveness, retained route-restoration proof, volatile-data
  cleanup, and normal case 1.2.57 return.
- Uses complete pinned components for revision 85. **Flash differences** remains
  unavailable for this release because its codec also differs from Stock.
- Opens in **Easy Mode** at the site root with direct Web Bluetooth as the
  primary Smart Glasses update: choose Stock or current CFW, select the explicitly
  labeled Left and Right temples, confirm the assignments, and update both
  sides with the complete pinned package. The Case USB workflow stays hidden
  unless Bluetooth is unavailable, a Bluetooth update fails, or the operator
  explicitly opens it for a generally non-working or inaccessible device.
- Keeps the existing multi-pane console as **Advanced Mode**, including all
  manual analysis/recovery controls, and adds the same Update/Restore selector
  and automatic Case-USB recovery action beneath its firmware menu.
- Uses direct Web Bluetooth as the primary update transport. Chrome selects
  the advertising Left and Right temples separately; the flasher rejects a
  wrong-side, missing-side, or conflicting advertised name before connecting.
  It then sends only a complete six-component bundle whose package digest,
  topology, component CRCs, and Apollo MRAM bounds already passed the browser's
  compiled-in pins.
  Every 4-KiB block requires an explicit ACK and every component requires an
  END verification. An explicit NAK permits a bounded in-place resend; a bare
  ACK timeout is ambiguous and restarts the whole component from FILE_CHECK
  without replaying the block.
- Presents both recovery targets under Recover: three-step inactive-bank
  staging/activation for the charging case and a separately gated left,
  right, or both-temple reinstall for responsive Smart Glasses.
- Decodes read-only Apollo510 INFOC and active INFO0 debugger dumps locally,
  then fails closed unless every known SBL UART field matches the pogo route.
- Provides a floating, downloadable **Show Console Log** under Recovery,
  including operation lifecycle, bounded progress milestones, device transport
  messages, and browser failures.
- Shows operation-count progress and the current task in the right-hand footer
  for every analysis, backup, probe, staging, activation, reset, and restore.
- Requests a browser Screen Wake Lock for every persistent firmware mutation,
  reacquires it when the tab becomes visible again, releases it when the
  operation ends, and warns when browser or operating-system policy refuses
  sleep prevention.
- Offers authenticated attended remote service: the person selects one exact
  G2 Case CH340 interface and starts an expiring session once. A separately
  authenticated technician can then operate that serial interface through the
  complete WebFlasher—including diagnostics, backups, resets, and guarded Case
  or Smart Glasses recovery—until the person ends the session. The browser
  grants no access to files, applications, cameras, microphones, or other USB
  devices.

## Important limitation

This is a **charging-case recovery and running-temple reinstall tool**. It is
not a dead-temple recovery tool.

The stock G2 case firmware does not expose a USB command that writes Apollo
firmware to an unresponsive glasses temple. The case can power, reset, and
check the glasses, but this tool cannot reflash a dead left or right temple
through the stock case.

SybilSight has physically verified that a reviewed, volatile SRAM payload can
use the case's existing USART3/YHM2510 front end to exchange fixed status and
version requests with either **running** temple. That is not a stock
USB-to-pogo command, a generic byte bridge, or a dead-application recovery
mechanism. After explicit seated-glasses confirmation, the webflasher can
load that exact digest-pinned bridge into high case SRAM. The payload contains
only embedded status/version requests and cannot accept arbitrary temple
bytes or firmware-transfer commands.

That boundary also applies to the reviewed CFW. Its case component is
byte-identical to stock case 1.2.57, so the webflasher never presents case-bank
staging as a way to install CFW. Instead, the guarded running-temple control
loads a volatile, hash-gated case bridge and sends only the pinned CFW Apollo
main. The stock case application itself still has no such forwarding command.
This path cannot run if the temple application or its UART task is dead.

The case write and bank-activation path is research-derived and experimental.
It has not been physically validated by this repository on sacrificial
hardware. Read the safety section before using any write operation.

“Flash differences” does not mean sparse arbitrary-address programming. The G2
OTA receiver has no block index, destination offset, or installed-MRAM readback:
it accepts one contiguous component stream and validates the complete
component CRC at finish. Skipping changed ranges within
`ota/s200_firmware_ota.bin` would shift or truncate the staged image. The safe
difference unit is therefore a complete changed component; byte-identical
components are the only data omitted from the wire operation. Automatic
Update falls back to the complete pinned target main whenever the exact
differential source is not proven. It also falls back after a completed
differential transfer fails target boot/liveness, but only when exact Case
route cleanup and a fresh bilateral recovery reset prove both running temple
applications remain reachable.

## Current firmware model

Official G2 2.2.6.10 is a six-component bundle for the codec, BLE
coprocessor, touch controller, charging case, Apollo bootloader, and Apollo
main application. The Apollo510B side uses a single in-place application, not
an A/B rollback:

- Even bootloader base: `0x00410000`
- main application base: `0x00438000`
- staged-install flag boundary: `0x007FE000`

The bootloader can replay a complete staged main image after some interrupted
installs, but no last-known-good application slot or boot-attempt rollback has
been found. It also does not initialize the application's UART2 case link, so
a transparent case bridge would not itself create a dead-temple recovery
route.

In every mirrored G2 main release from 2.0.1.14 through 2.2.6.10, the running
Apollo application configures UART2 at 1,000,000 baud, 8N1, without flow
control:

- Apollo GPIO42/TX reaches case PB9/USART3_RX.
- Apollo GPIO44/RX is driven by case PB8/USART3_TX.
- The case selects the left or right path through its YHM2510 front end and
  time-separates TX-only and RX-only operation.

The current SybilSight CFW is **230.87** on stock **2.3.0.24**. It fixes the stale
230.84 direct identity reply in 230.86 that prevented capability negotiation. It adds the
keyboard relay from pinned upstream revision 39 and Guardian peer-MAC diagnostics to the exact revision-84 parent,
while preserving the other five component payloads. The stock version remains
2.3.0.24; a nonce-bound `SybilSight/230.87` identity reply from each temple proves
which firmware is installed.

The eleven offline firmware checks pass, including emitted ARM hooks, inherited
payload preservation, sanitizers, and malformed-input handling. Keyboard pairing,
real key delivery, and simultaneous capture/display behavior still require
physical-glasses qualification. The listing and flash manifest retain
`hardwareValidated: false`.

Bundle SHA-256:
`97dcac92482bfe01b6375b6096f949572261a299a0341489299c1eb6ffae6fbb`.

### Application-alive pogo OTA

The current G2 main application contains a product-test dispatcher on its
1-Mbaud case/pogo UART. Commands `0x52...0x55` wrap the same normal component
OTA service used by the BLE `0xC0/0xC1` path:

| Command | What status zero proves | What it does not prove |
| --- | --- | --- |
| `0x52` | Product-OTA state initialized and normal OTA start dispatched | Any file or MRAM write |
| `0x53` | The exact 128-byte component header was accepted and forwarded | Payload storage |
| `0x54` | Sequence, length, and CRC checks passed; at 6,000-byte/final boundaries work is queued to the normal parser after the reply | Durable filesystem or MRAM commit |
| `0x55` | The normal OTA parser ran and returned its shared component-result byte | Reboot, installation, or the final bootloader MRAM copy |

This is a credible reinstall route only while a temple's main application and
UART task are alive. It is not a bootloader protocol, installed-MRAM backup,
or dead-temple recovery path.

The later commit boundary is component-specific. Apollo main firmware is fully
staged as `ota/s200_firmware_ota.bin`; only after its complete staged-file CRC
passes does the application write update flag `0x55555555` and reset so the
intact Even bootloader can install it. The Apollo bootloader is staged as
`ota/s200_bootloader.bin` and then copied directly into MRAM at `0x00410000`.
Its shared `0x55` result can report success before that later copy occurs.
Power loss or copy failure can therefore destroy the only Even bootloader
despite a successful-looking reply.

The stock case USB factory dispatcher does not originate or forward these
commands. SybilSight first verified the reconstructed path with fixed
`yhm-immediate-rx` probes, then physically validated a host-commanded,
one-request USB bridge. The working sequence selects one YHM2510 route,
transmits an internally embedded unframed request, switches USART3 from
TX-only to RX-only, and begins capture immediately—before any YHM/PMIC
diagnostic adds enough delay to miss the short reply.

Both left and right routes returned checksum-valid `5A A5 FF` application
frames with zero USART errors:

| Query | Physically observed result |
| --- | --- |
| Status `0x13` through the host bridge | Left 4,497 mV / 99%; right 4,487 mV / 99% |
| Version `0x24` | Both temples report firmware 2.2.6.10 and hardware revision 5 |

The reviewed browser-safe bridge is exactly 1,720 bytes with SHA-256
`e30e143d522e5a5d0b10a92a15610badcc6aef014333716a94eae183b14dc258`.
It accepts only status, version, or a no-contact exit self-test. All successful
route reads/writes and transmit counts matched, the starting YHM image was
restored byte-for-byte, the retained proof/result regions were cleared, and
stock case firmware 1.2.57 resumed normally. A non-idle charging-route image
was also physically observed to fail closed before transmission.

The webflasher keeps this fixed read bridge for diagnostics and separately
embeds the exact reviewed 2,952-byte V7 write bridge
(`eba56380f04bf00ad9d87dffbc40c3292ec5b3cee458d3607c8cffd0dcbe335b`).
Neither path is an
arbitrary USB-to-pogo sender. The writer's SRAM code permits only the version
query and Apollo-main `0x52...0x55` state machine, while the browser
independently permits only the pinned Stock 2.2.6.10 and reviewed CFW bundles
and their exact main payloads.

The shared fail-closed host validates the complete bundle, permits only the
Apollo main component, never blindly replays `0x52` start or `0x53` header,
and never replays an explicitly rejected `0x54` DATA record or an ambiguous
transport failure. Only the separately audited, checksum-valid Case status-6
silence with zero UART errors may trigger a bounded same-record resend, as
described below. Hardware returned explicit,
unadvanced DATA rejections at records 349, 753, 874, and 1,663; same-record
retries after 15, 30, and 60 seconds all produced no complete frame. The Case
path now ends that component attempt, proves Case/YHM cleanup, issues the
bilateral reset, verifies both contacts and applications, and begins a fresh
component from START. It normally permits three total component attempts unless a
conservative restart returns the same `0x54/status 1` rejection within 64
records of an earlier rejection on the same route and target. That clustered
pattern is treated as a persistent receiver/storage boundary and stops before
an unproductive third full-component attempt. Missing,
malformed, or timed-out replies are also never replayed. Together with the
upstream `g2flash.py` observation that this grammar carries no destination
block index, this keeps DATA recovery fail-closed. The host also requires one fresh
checksum-valid read-only version reply immediately before the first OTA
command, waits 1 second at each 6-KiB handoff, increases that to 2 seconds
after 75%, and doubles both values for a restarted component. The
whole-component restart budget is four after a verified DATA failure with
exact cleanup proof, and six for the exact retained status-16 host timeout
with complete route restoration, Case 1.2.57 return, and bilateral
reset/liveness; intermediate restarts use doubled pacing and the
budget-exhausting restart uses triple pacing (the pacing escalation is
asserted against the exported budgets rather than fixed attempt numbers). The final DATA
record gets a 15-second settle, 30 seconds on a normal restart, or 45 seconds
on the status-16 final recovery, with
host-only keepalives. Success requires both the checksum-valid zero-status
`0x55` reply and postflight liveness. A terminal failure preserves a
failed/uncertain audit, restores Case/YHM state, and performs the final
bilateral reset when cleanup is proven.

The 2026-07-26 speed qualification rejected a larger Case storage batch. A
12-KiB `balanced-lab` right-Stock run received an explicit DATA rejection after
691,000 accepted bytes, with zero temple UART errors and exact cleanup. A fresh
6-KiB conservative run then accepted all 3,524 Stock-main records and
3,523,396 bytes, FINISH/postflight, exact YHM restoration, Case 1.2.57 return,
and final bilateral reset/liveness. It took 1,571 seconds. Consequently:

- Update uses the complete changed-component plan and transmits zero unchanged
  components when installed provenance is trusted;
- Each compatible reviewed Stock ↔ CFW pair sends only the complete target Apollo main;
- Restore remains the complete reviewed-image operation;
- Case USB retains the 6-KiB deferred-write boundary; and
- `balanced-lab` remains explicit-risk research, not a faster default.

A fresh whole-component retry may use the hardware-qualified
`conservative-retry` profile: the batch remains 6 KiB while settle intervals
double to 2/4 seconds and the final settle becomes 30 seconds. It is valid only
after exact cleanup, bilateral reset/contact/liveness proof, and a new START;
the rejected DATA record is never replayed.

Three 2026-07-30 production attempts disproved pacing as a complete fix for
this Case-to-temple route. Build `e8110e4` rejected record 800 two records after the 798,000-byte
deferred boundary despite a three-second boundary settle. Build `449b15c`
serialized every 1,000-byte record for one second, but rejected record 542 two
records after the 540,000-byte boundary because that change granted the true
six-record deferred commit only the same one-second pause. Build `e81844e`
then retained that per-record serialization and gave every true 6-KiB
boundary an uninterrupted eight-second early or twelve-second late settle,
yet the right temple cleanly rejected record 494 after 493,000 accepted bytes.
All three attempts retained zero temple-UART and host-transport errors, exact
YHM restoration, Case 1.2.57 return, and checksum-valid bilateral 2.2.6.10
liveness after the final reset. The non-clustered rejection points moved
earlier as pacing increased, so the browser no longer escalates this signature
with more Case-USB delay. It stops after verified cleanup and directs the
operator to the fresh Bluetooth full-package path.

A 2.0.7.16 cross-version run provided the clustered-boundary evidence. The
right temple rejected record 2,184 after 2,183,000 accepted bytes, then
rejected record 2,219 after a fresh START, exact cleanup, bilateral reset and
doubled settle pacing. Those records are only 35,000 payload bytes apart. A
third attempt rejected record 34 and provided no stronger recovery evidence.
The host now records command, status, record, accepted bytes and target size
for explicit rejections and stops after the second clustered boundary while
still performing verified cleanup and final bilateral liveness.

A silent DATA record — no reply at all — is a different failure from an
explicit rejection, and a 2026-08-19/20 remote session isolated its
signature across six audited transfers. Every silent failure retained
`hostChunkOffset` 1009 (the complete record left the host), zero temple-UART
and zero host RX/TX/TC error counters, and `acceptedSize` frozen at exactly
`expectedSequence` × 1000: the record was never accepted, never garbled, and
never acknowledged. The stall points were scattered (268,000 to 1,344,000
bytes), ruling out an address-linked wall, and the host-side counters rule
out the USB link. The working theory is the charge-management silence this
README already documents for the post-reset window, landing mid-transfer:
the pogo contacts carry charging and the UART together, both temples sat at
98–100% where charge-current steps are frequent, and the only route that ever
completed a full 3.5 MB transfer was one whose temple reported charge done.
The DATA handler therefore recovers a silent record in place: it settles
2 s / 8 s / 20 s and retransmits the identical record with the identical
sequence byte — at most three resends per record and twelve per component
attempt. The temple's own sequence guard is the safety: it accepts only the
record it is waiting for, and a status-1 rejection of a resend proves the
lost-acknowledgement case (the record was already committed), which advances
to the next record; a genuine desynchronization self-corrects because the
next record is then rejected on its first transmission and stops the attempt
through the unchanged explicit-rejection path. An explicitly rejected record
is still never replayed, and a silent record still never escalates the
remembered pacing level. The per-record reply wait is 40 seconds before a
resend is considered. The same session also corrected bilateral post-reset
verification for one-route repairs: a seated temple outside the run's route
selection is verified for liveness — hardware revision 5 and a checksum-valid
version reply — rather than asserted at a version the run never installed,
which previously failed every single-route repair of a split-version pair.

The first 100-query gate was retired after a fresh hardware comparison showed
the live left route fail at query 52 and the already verified-stock right
route fail at query 53, both with zero UART error flags. Slowing the left probe
to 250 ms moved the failure to query 15, showing an elapsed app-mode route
window rather than a left-contact-specific query count. A later controlled
session then reproduced a missing START after the replacement 10-query gate,
while the identical START was acknowledged after one fresh version query.
Repeated probes were therefore consuming the route they were intended to
validate. The replacement is a single just-in-time checksum-valid liveness
query.

The first Bluetooth-off left restore iteration then exposed a separate CH340
idle-boundary defect before any OTA payload reached the temple. Retained bridge
state showed `ota_state=0`, zero declared/accepted bytes, and a host-header
timeout after exactly five of ten bytes. Both the Python and browser writers
therefore flush transaction headers as two paced five-byte writes; payload
flow control and all non-idempotent replay prohibitions remain unchanged. A
read-only transition then proved that the former two-second drain outlived the
selected app-mode route, while 250 ms retained a checksum-valid reply. The
pre-start drain is therefore 250 ms.

Nine experimental case-USB runs were attempted with the reviewed CFW.
Attempts 1 through 5 ended `failed_or_uncertain`. Attempt 3 used bridge
SHA-256
`9945e4cd3b2ba1edb2328b5ddf6d3580443d566d333aef8e4d061f2981febecd`
but received no case-bridge response header. Attempt 4 used diagnostic bridge
SHA-256
`8370f0a7600a986b1b0e95b8e4798a32b03060b9e0e462bb6e4931bae2ea6833`.
It confirmed the right temple was running 2.2.6.10/hardware 5 and its retained
diagnostics showed 97,000 of 3,539,474 main-image bytes accepted, expected
sequence 97, 100 temple transmits, 10 temple responses, and zero reported
temple-UART errors. It then stopped returning host responses. The retained
result had a zero restored-register mask and no cleanup proof, so the log does
not establish a complete transfer, restored case routing, or a known final
temple state.

Attempt 5 used bridge SHA-256
`9138198c7d031f9a98a5d20c0df55293fdd3b37489c7fddeb4d94c7eed07018f`.
It timed out after receiving only five bytes of the host transaction header,
accepted no firmware payload, and never contacted the temple application
beyond one transmit attempt. Its retained record nevertheless contained the
expected proof, matching baseline and restored YHM bytes
`810004aeae03812022ff`, and baseline/selected/restored masks of `0x3ff`.
Stock case firmware 1.2.57 resumed. This is useful fail-closed restoration
evidence, but the runner correctly did not mark cleanup verified because the
retained terminal status was `16` (host request timeout).

The reviewed case-write bridge source now lives alongside the SybilSight host.
Its V4 build gives allowlisted START, HEADER, DATA, and FINISH requests a
longer bounded temple-response capture window while retaining the short window
for read-only requests, and rejects a mutating setup when the Case idle-route
phase does not match the selected temple. It assembles to the declared 2,920
bytes with
SHA-256
`9ab41ffe1b906869b264c9ba3aa739f3bda0ee8bf0051cf67679c204dd86ac2c`.
The earlier V3 bridge completed CFW attempt 6 on the right:

- the reviewed CFW bundle SHA-256 and main-payload SHA-256 were pinned;
- preflight reported firmware 2.2.6.10 and hardware 5;
- all 3,539,474 bytes were accepted in 3,540 records with zero retries;
- the `0x55` finish acknowledgement was received;
- postflight again reported firmware 2.2.6.10 and hardware 5;
- all ten YHM registers were restored byte-for-byte;
- retained status was zero and case firmware 1.2.57 resumed normally.

The postflight version cannot distinguish stock from this CFW because both
report 2.2.6.10, so the input bundle and main-payload hashes remain essential
provenance. Attempt 7 used the same bridge on the left route and failed closed
at setup status 3 because the observed YHM baseline was not an allowlisted
seated-idle state; it transmitted no firmware bytes.

Attempt 8 reached the left temple with the same bridge and reviewed CFW.
Preflight again reported firmware 2.2.6.10/hardware 5. The temple accepted
2,733,000 of 3,539,474 Apollo-main bytes before returning explicit status 1
for a `0x54` data record. The audit retained 2,733 as the expected next
sequence count, zero temple-UART errors, complete baseline/selected/restored
masks, byte-for-byte YHM restoration, and normal case firmware 1.2.57 return.
The run remains `failed_or_uncertain` because there was no finish
acknowledgement or postflight version.

That explicit rejection exposed one narrowly safe retry case missing from the
original host policy: a rejected record does not advance the temple's expected
sequence, so the exact CRC-protected record can be retried once after the
6.5-second deferred-storage window. A lost, malformed, or timed-out reply is
ambiguous and is never replayed. Start, component-header, and finish
transactions also remain non-replayable.

Attempt 9 then completed the left-temple transfer using the same pinned bridge
and reviewed CFW. All 3,539,474 bytes were accepted in 3,540 records with zero
retries, the `0x55` finish acknowledgement arrived, and postflight reported
firmware 2.2.6.10/hardware 5. The retained result recorded status zero,
complete baseline/selected/restored masks, byte-for-byte YHM restoration, and
normal case firmware 1.2.57 return.

A later integrated-Chromium Stock-to-CFW difference test exercised the
production artifact through the corrected local UI. The plan skipped five
byte-identical components and selected the complete changed Apollo main after
finding 16,117 differing byte positions. The first run exposed a browser-only
defect: `serial.js` handled an explicit DATA rejection using
`TempleRejectedError` without importing that class. The run stopped without
`FINISH`, restored the Case, and completed bilateral reset/liveness
verification. The missing import was fixed and covered by a regression test
that distinguishes an explicit rejection from a missing or malformed reply.

The corrected run then completed the right CFW installation: all 3,540 records
and 3,539,474 bytes were accepted, `FINISH` was acknowledged, postflight
reported 2.2.6.10/hardware 5, all YHM registers were restored, and Case 1.2.57
returned. On the left, DATA record 2,800 was explicitly rejected after
2,799,000 accepted bytes. The host waited 6.5 seconds and replayed that exact
unadvanced record once; the replay produced no complete temple response, so
the host stopped without `FINISH`. Two later fresh left-only setups, including
one after a 90-second settle, failed closed at status 3 before transmitting
firmware. The final standalone `DEB0` reset reported both contacts and
checksum-valid application replies. The tested device therefore ended with
hash-proven reviewed CFW on the right and its previously proven official Stock
installation on the left.

A 2026-07-26 repeat selected only the still-Stock left route. Case 1.2.57,
left-route presence, the pinned CFW hashes, and the five-skipped/one-changed
difference plan all passed. The volatile writer then exhausted four bounded
setup attempts because every YHM baseline was outside the reviewed
mutation-compatible seated-idle allowlist. The stop occurred before START:
zero firmware bytes were accepted and no OTA mutation began. The retained
result did not prove a complete route restoration, so the browser correctly
withheld automatic continuation and did not loop another flash. Case 1.2.57
returned, and the standalone `DEB0` reset/recheck subsequently confirmed both
contacts and checksum-valid application liveness.

This result does not justify widening the YHM allowlist. `GLS_L=1` proves
presence, not a safe router phase. Audits now retain the bounded setup-attempt
count, `otaMutationAttempted=false`, zero accepted firmware bytes, and a
specific `yhm_setup_non_idle_zero_byte_boundary` recommendation. After this
signature, keep the current Stock/CFW provenance, stop wired setup retries,
and make the standalone bilateral reset/recheck the final hardware mutation.

A later default-behavior test selected the newest official Stock bundle,
**Both temples**, and **Complete pinned Apollo main** without changing any
recovery selector. The right route accepted records 1–338, explicitly rejected
record 339, then returned no complete response to the one permitted exact retry
after 6.5 seconds. The host stopped without FINISH and did not begin the left
route. Case/YHM cleanup was verified, so the automatic final `DEB0` ran and
checksum-valid liveness passed on both sides. The result is not a Stock
installation proof: the right image provenance is failed/uncertain, while the
unattempted left retains its previously verified official Stock provenance.
The recovery proof card now displays the selected target's own byte and record
count rather than the historical reviewed-CFW count.

Local Vite development now proxies versioned, immutable
`/firmware-updates/source-files/2…` artifacts to the production WebFlasher
origin. The catalog remains local, while missing generated archive binaries no
longer fall through to Vite's `index.html` and fail later as an unsupported
firmware file.

A later failed-OTA recovery added one more hardware result. The right display
worked, but the Case initially reported `GLS_L=0, GLS_R=1` and the left
application did not answer. The fixed reset probe reproduced the stock
dual-route reset waveform, restored its captured YHM image byte-for-byte, and
returned Case 1.2.57. Fresh telemetry then reported both contacts; a
checksum-valid left version reply decoded as 2.2.6.10/hardware 5, and the user
confirmed both displays working. That recovery sent no firmware bytes, so it
validates reset-and-liveness recovery—not an official-image transfer.

The subsequent 2026-07-25 rollback incident produced the first completed
case-USB official-image restore: the right temple accepted all 3,524 records
and 3,523,396 pinned stock bytes, returned firmware 2.2.6.10/hardware 5, and
the Case restored its YHM baseline byte-for-byte. The left data path became
intermittent despite `GLS_L=1` and normal charging voltage. It accepted 85,000
bytes on one attempt, then later read-only sessions lost complete frames at
queries 5, 41, and 81 with zero UART error flags. Presence/charging therefore
does not prove a reliable pogo data contact.

The browser and Python implementations now parse `GLS_L`/`GLS_R` from the
Case's `A3` line even when `otaGls` is absent (`otaGls` is reported separately
on `A4` by the tested Case), enforce the just-in-time liveness query before any
OTA mutation, and retain the validated final dual-reset/contact/version phase.
Case USB completed the pinned official Apollo-main transfer on the right. The
left product-test path remained unreliable after its interrupted 85,000-byte
session even with phone Bluetooth disabled: multiple fresh sessions sent START
but accepted zero header/data bytes. A fresh local BLE connection using the
reviewed upstream `g2flash.py` then completed all six pinned official
components: 1,053 status-zero block ACKs, six END status-8 (`UPDATING`)
verifications, zero
resends, and all 861 Apollo-main blocks. The prescribed final `DEB0` reset
subsequently returned checksum-valid 2.2.6.10/hardware-5 replies from both
temples. Application-dead recovery remains unproven.
Both continue to mark the Apollo bootloader component **OMIT FROM POGO** until
an independent SBL, MRAM-recovery, or SWD route is proven.

A later Chromium/Python recovery cycle isolated the remaining Case-path
timeout. Production Web Serial first failed because a CH340 packet contained
one ROM ACK plus only 31 data bytes; the local host now abandons that partial
transaction, re-enters the loader, and completes all option, flash, and SRAM
reads in 31-byte requests. With that correction, integrated Chromium completed
Case analysis, a full 512-KiB Case backup, and checksum-valid left/right
2.2.6.10/hardware-5 probes.

The V4 DATA capture window then crossed the former Stock failures at 829,000
and 840,000 accepted bytes and completed the right Stock main: 3,523,396
bytes, 3,524 records, zero retries, FINISH acknowledgement, postflight
liveness, YHM restoration, and Case 1.2.57 return. The left V4 session accepted
823,000 bytes before an ambiguous no-frame result and therefore did not send
FINISH or replace the previously proven six-component Stock installation.
The final `DEB0` reset was confirmed after all attempts; fresh Chromium probes
then returned the same checksum-valid 2.2.6.10/hardware-5 frame from both
temples.

V6 extends the bounded START/HEADER/DATA/FINISH receive loop to
`0x04000000`, retains the 2,920-byte SRAM layout, and supports exact
bidirectional phase adaptation between the five allowlisted seated-idle YHM
baselines. An integrated Chromium Easy Mode run completed the official Stock
main on both temples. The right accepted all 3,524 records on its first V6
attempt. The left explicitly rejected its first attempt, so the host performed
verified cleanup, bilateral reset and liveness, then restarted the whole left
component with doubled pacing; all 3,524 records, FINISH, postflight, YHM
restoration, and Case 1.2.57 return passed. The final `DEB0`, both contacts,
and both checksum-valid 2.2.6.10/hardware-5 replies passed. A following
default Easy Mode Stock Update transmitted zero firmware bytes because the
saved bilateral audit already proved the selected target; its reset/liveness
verification also passed.

One later Case reported the previously unseen YHM baseline
`811004aeaf03812033ff`. The mutation bridge correctly rejected it before route
selection with status 3, zero selected/restored/write masks, zero temple
transactions, and zero accepted firmware bytes. A later WebFlasher `2825fce`
run produced six verified zero-write probes around two bilateral resets and
settled through `811004aeaf03812033ff`, `810104afae03812033ff`, and
`810004aeae03812033ff`. Each is the exact counterpart of a reviewed seated
state with only YHM register 8 changing from `0x22` to `0x33`.

The browser now keeps the original five-state `reviewed-22` bridge byte-for-byte
and adds a separate `observed-33` profile. Both the 1,720-byte read-only bridge
and 2,952-byte writer are independently SHA-256 pinned; the profile binaries
differ from their reviewed originals at exactly three table bytes, each
`0x22 → 0x33`. The browser may select `observed-33` only after immutable
retained SRAM proves an exact recognized baseline, zero YHM writes, and zero
temple transmissions, followed by fresh Case 1.2.57 and seated-contact
confirmation. The two unobserved table states remain byte-identical to the
reviewed profile. The selected writer still requires complete selected and
restored masks plus byte-for-byte restoration. Every other baseline remains
fail-closed. This electronic profile is not labeled Frame A or Frame B because
the Case does not expose its mechanical fit variant.

For offline analysis, selected `EVENOTA` bundles show the exact number of
1,000-byte `0x54` records and final sequence value for each component. The
recovered writer grammar uses an exact 128-byte component header for `0x53`,
CRC-16/CCITT-FALSE over each `0x54` data payload, a modulo-256 sequence, and
6,000-byte deferred batches. The expected sequence starts at zero. An explicit
rejection proves that the current sequence did not advance, but Case-path
hardware showed that the receiver does not recover reliably from an
in-session retry of an explicitly rejected record. The current host never
resends an explicitly rejected DATA record. Only a checksum-valid Case bridge
status-6 reply with zero UART errors permits an in-place retry: the host first
waits through a bounded roughly 70-second reply window, then may settle and
resend the identical record and sequence up to three times, subject to a
twelve-recovery per-component budget. A status-1 duplicate rejection on a resend advances to
the next sequence; a rejection on that next record stops the attempt. An
unresolved component still requires exact cleanup and reset/liveness proof
before a fresh complete START. Start and header are not replay-safe.
Offline calculation never contacts a temple. During a real
transfer, each acknowledgement is
parser acceptance rather than independent proof of a durable write. The final
acknowledgement, post-reset version, route restore, retained-proof cleanup, and
case-application return are all mandatory for a successful audit.

### Temple backup boundary

The current Apollo application routes BLE OTA lanes `0xC2/0xC3` to a
running-application LittleFS export service. Static analysis indicates that an
authenticated BLE client could potentially retrieve
`ota/s200_firmware_ota.bin` if the staged file remains after the last update.
That would recover the received main-application OTA artifact, not a snapshot
of installed MRAM.

The export does not include the separately installed Even bootloader,
pairing/calibration/key material, INFO0/INFOC, or current internal-memory
state. Present file availability and the full authenticated request sequence
have not been physically validated. The stock case and this USB webflasher
cannot reach `0xC2/0xC3`, so the combined backup does not claim an
installed-memory dump. Instead, it records checksum-validated version and
hardware snapshots from both running temples and embeds the matching official,
digest-pinned `EVENOTA` recovery bundle. This preserves a complete glasses
recovery image for the reported release while keeping the installed-MRAM
boundary explicit in the artifact.

### Dead-application recovery candidates

Ambiq's protected SBL can support a wired UART update after an invalid OEM
image or a provisioned GPIO override, but retail G2 enablement has not been
established. The normal application's proven GPIO42/GPIO44 pogo route is only
a candidate: SBL UART enablement, module, pins, baud rate, override pin,
receive window, lifecycle policy, and image authorization come from
per-device INFOC/INFO0 provisioning.

The stock case has no SBL `HELLO` implementation. A dead-temple claim therefore
requires a read-only INFOC/INFO0 dump and the full, unmasked
`RSTGEN->STAT` value, followed only if provisioning matches by a passive SBL
window capture. Until then there is no proven retail pogo, BLE, or stock-case
path for reflashing an application-dead temple.

An experimental, application-independent **HELLO-only discovery probe** is now
available in [`scripts/case_sbl_discovery/`](scripts/case_sbl_discovery/README.md).
It validates complete CRC-correct Ambiq STATUS frames, preserves raw bytes,
and verifies exact Case restoration. It does not implement an Apollo image
writer. Case charging-power changes are not proof of a battery-powered temple
reset; a missing response must not be presented as proof that recovery is
unavailable. A cold-start capture must be armed before the depleted temple
touches powered contacts.

The prototype also has a bounded GPIO **weak-bias** entry experiment for PB8
or PB9, either polarity: a checked five-second input-pull window, verified
release, then HELLO capture. See the probe README for build and insertion
instructions. Retail provisioning, Apollo-pad signal delivery and reset timing
remain unverified; this does not implement an image writer or a proven reset.

The offline decoder in the webflasher checks the recovered provisioning words
without transmitting to hardware:

- INFOC `BOOT_OVERRIDE` at `0x400C2250`
- INFOC `WIRED_CONFIG` at `0x400C2254`
- INFOC active-INFO0 selector at `0x400C23FC`
- active INFO0 UART words at offsets `0x28...0x3C`
- active INFO0 receive timeout at `0x54`
- active INFO0 MRAM-recovery control at `0x68`

An exact match to the known application contacts requires UART2 enabled,
configuration word `0x0F4240C0` (1,000,000 baud, 8N1),
`0x00002A2C` (GPIO44/RX and GPIO42/TX), and pin-function words
`0x00000004, 0x00000004, 0, 0`. MRAM wired recovery additionally requires
the control word's master field to be `0x6` and its wired-recovery bit to be
set. These values are a matching hypothesis for a retail dump, not evidence
that all G2 temples were provisioned this way. A positive result establishes
only a restore candidate; Ambiq's documented UART host does not provide
installed-MRAM readback.

## Requirements

- A current Google Chrome, Microsoft Edge, or other Chromium browser with Web
  Serial or WebUSB.
- HTTPS when using a hosted copy, or `localhost` during development.
- A visible WebFlasher tab while flashing. The HTTPS deployment requests a
  Screen Wake Lock automatically; if the footer reports it unavailable,
  connect AC power and temporarily disable automatic system sleep.
- An Even Realities G2 charging case.
- Both Smart Glasses temples seated and running for the combined backup.
- A USB-C **data** cable, not a charge-only cable.
- Stable USB power for the entire backup or recovery operation.

The browser should offer a serial device with USB ID `1A86:7523`. Depending on
the operating system, it may appear as a CH340/CH341 device or as
`/dev/cu.usbserial-*`.

Direct WebUSB is reserved for an enabled device-side Remote Support session
and remains hidden during normal local use and technician-role sessions. It
can be unavailable when the operating system has already bound the CH340
interface to a native driver; use Web Serial on that computer instead.

## How the webflasher works

### 1. Factory-console analysis

The case is opened at 1,000,000 baud, 8 data bits, no parity, and 1 stop bit.
The webflasher uses only the read-only factory commands:

| Command | Purpose |
| --- | --- |
| `DEA0` | Case model and firmware version |
| `DEA2` | Eight-byte factory identifier |
| `DEA3` | Battery, lid, USB, glasses-presence, and temperature telemetry; the tested Case omits `otaGls` here |
| `DEA4` | Scalar case state plus asynchronous telemetry containing `otaGls` |

Analysis exposes only those read queries. The separate, user-invoked glasses
check exposes `DEB0`, a traced reversible hardware reset of both temples; no
provisioning, PMIC-repair, ship-mode, or other factory controls are exposed.

### 2. ROM-loader inspection

The webflasher changes the case's USB control signals to enter the immutable
STM32 ROM loader at 115,200 baud, 8 data bits, even parity, and 1 stop bit. It
then verifies the expected product ID, reads the 128-byte option block, and
inspects both 256 KiB flash banks.

After the browser grants access to exactly one matching `1A86:7523` Case, later
analysis and recovery operations reuse that authorized port. A chooser remains
mandatory when no matching Case is authorized or more than one is available.
When selecting another Case, WebFlasher closes its prior local WebUSB or Web
Serial port before opening the next picker. It also starts port teardown when
the page is hidden for navigation or closed, and clears stale analysis state
if restored from the back-forward cache. A browser-held USB interface may
still require physical reconnection or a browser restart if Chrome does not
release it after the page is gone.

CH340 reads can end after one 32-byte USB packet even though the STM32 already
returned to command mode. That packet contains the one-byte ROM ACK followed by
exactly 31 payload bytes. A timed-out block is never appended to a backup. When
the browser detects this exact boundary, it discards the prefix, closes the ROM
session, re-enters and re-identifies the immutable loader, and switches all
remaining reads to complete 31-byte requests. Other transient short reads get
bounded whole-block retries after the same fresh-session synchronization. This
prevents stale partial bytes from being mistaken for the next command
acknowledgement. On 2026-07-25 the hosted browser reproduced the deterministic
boundary repeatedly at option-memory `0x1FFF7800`, receiving 31 of 128 bytes.
The corrected live backup then found the same boundary while verifying the
volatile pogo bridge at SRAM `0x20010000` (31 of 256 bytes), so the adaptive
reader is used for flash, option memory, retained proof, and bridge readback.
Read-only temple probes also use bounded fresh-loader synchronization retries;
the first retry run showed that a Case can still be returning from the backup
console when the immediately following probe first asserts the loader signals.
After the verified SRAM jump, both read-only and writer bridges release BOOT0
before Web Serial changes framing. The Python flasher and the browser writer
already did this; the 2026-07-25 browser backup exposed and corrected the
missing release in the read-only probe.

The browser bridge now keeps the ROM loader's `115200 8E1` framing and one
continuous Web Serial session through the SRAM `GO`, banner, and host request.
This avoids a CH340 close/reopen reset boundary. Read-only route-phase status
`3` remains fail-closed. The host now requires the retained result to prove a
complete ten-register baseline read, zero YHM writes, zero selected/restored
masks, and zero temple transmissions before retrying. It records the exact
baseline, leaves the stock Case application undisturbed for 15 seconds and
then 45 seconds, and re-confirms Case 1.2.57 plus seated contact before each of
the two fresh fixed-bridge retries. No temple request is transmitted until the
YHM baseline matches the allowlist; a text-only status error cannot authorize
a retry.

The option bytes determine which physical bank is mapped as the running bank.
The UI reports the active and inactive physical-bank numbers rather than
assuming that a fixed address always means the same physical bank.

### 3. Running-temple read bridge

After the case reports the selected temple as present and the user confirms it
is seated, the webflasher:

1. enters the immutable case ROM loader;
2. verifies the pinned bridge SHA-256;
3. clears the retained proof/result regions;
4. writes and reads back all 1,720 bridge bytes at `0x20010000`;
5. executes one embedded status or version request;
6. validates the USB reply and the temple frame;
7. re-enters the ROM loader and verifies retained operation, route, byte
   counts, zero UART errors, all router masks, and byte-for-byte YHM restore;
8. clears and rereads both retained regions; and
9. returns to the stock case application.

The bridge writes case SRAM, not flash or option bytes. It writes no persistent
temple state. If the YHM baseline represents an active or non-allowlisted
charging route, it returns status 3 before selecting a route or transmitting.
SybilSight physically validated the payload and host protocol with its Python
runner. Integrated Chromium has exercised the read-only path and a CFW write
that failed closed before FINISH; retain the audit for every browser write.

### 4. Guarded running-temple CFW writer

For the exact reviewed CFW or official recovery package, the webflasher loads
the separately pinned 2,952-byte V7 bridge at `0x20010000`. It first requires
case firmware 1.2.57. Automatic Apply enables **Update Charging Case first**
by default; when needed it stages the latest official Case image in the
inactive bank, verifies it byte-for-byte, activates it, and re-analyzes the
Case,
fresh seated-route telemetry, the complete CFW bundle SHA-256, the Apollo-main
payload SHA-256, hardware revision 5, and explicit user confirmations.

The host uses 32-byte stop-and-wait USB chunks and replays no START, HEADER,
or FINISH transaction; the one bounded exception is a silent DATA record —
no reply, no acceptance, no UART error — which is retransmitted in place with
the identical bytes and sequence byte under the temple's own sequence guard
(see the silent-record recovery above). An explicit DATA rejection or
ambiguous reply still ends that component attempt. After exact cleanup,
bilateral reset, contact and liveness proof, Easy Mode may begin a fresh full
component within the four-restart budget, with doubled pacing on intermediate
restarts. An exact retained status-16 host timeout widens the budget to six,
with the budget-exhausting attempt triple-paced after the same reset and
liveness proof. V6 rejects a mutating setup before
temple transmission when the Case idle-route phase does not match the selected
side. A bilateral run may reorder left/right in either direction only from an
exact allowlisted zero-write opposite-phase proof, capped at four adaptations.
V7 also handles an observed CH340/USART1 failure in which the Case emitted
only two bytes of a response after accepting DATA. The SRAM bridge
reinitializes USART1 and retransmits only its cached checksum-framed `G2RX`
response; the browser discards the short prefix and synchronizes to that
complete frame. A later run reached cached `G2RX` markers but received only
three of the seven header-suffix bytes on the final candidate. Build 6454760
then received complete headers but stopped twice after 7 of 11
payload/checksum bytes. The browser now uses a bounded 256-byte whole-frame
scan and a two-second inter-byte candidate gap inside an extended response
deadline, allowing another cached retransmission to replace either an
incomplete header or payload. Every complete candidate must match the expected
sequence and checksum. It never retransmits the temple DATA request.
If every host-response attempt fails, immutable-ROM readback may prove a status-16
fatal cleanup only when all route masks are complete and the ten restored YHM
bytes exactly match the allowlisted baseline. That proof permits a fresh
whole-component restart after the bilateral reset/liveness gate; it is not a
transfer-success proof.
If an intermediate or final reset returns a transient no-frame, non-idle YHM,
missing-contact, missing-telemetry, or missing-application-banner result, Easy
Mode sends one bounded second bilateral reset and repeats the read-only
contact/application gate. Wrong versions, incomplete cleanup, a second
failure, and every non-allowlisted failure still stop immediately.
Single-route Advanced repairs use the same bilateral rule: every intermediate
DEB0 gate and the final DEB0 gate verify both seated temple applications, not
only the route being rewritten.
Success additionally
requires the exact `0x55` acknowledgement and a checksum-valid postflight
version. It then exits the bridge, binds the retained proof to the route and
final host sequence, verifies all ten YHM registers were restored
byte-for-byte with zero UART errors, clears and rereads the volatile evidence,
and requires the normal case 1.2.57 banner.

If a running temple has an interrupted product-test session and repeated fresh
`0x52` START requests receive no frame while accepting zero header/data bytes,
or returns a clean explicit DATA rejection at the maximum reviewed pacing,
stop retrying that state machine. Restore the Case/YHM state, issue the
bilateral reset, and use a fresh BLE full-component session when the arm
advertises. The July 25 left recovery established this fallback with the exact
pinned stock package. Browser and Python audits label the zero-byte signature
`wired_start_no_frame_zero_byte_boundary` and record that START/HEADER replay
is forbidden. Easy Mode now performs the same reviewed direct-Bluetooth
protocol after two explicit side selections, while keeping the package,
component, retry, and memory-boundary gates local in the browser.

Any missing transaction or cleanup proof is reported as
`failed_or_uncertain`. The next selected route is not attempted. No bridge
operation erases or writes case flash, case option bytes, the Apollo
bootloader, or peripheral firmware.

#### Stock ↔ CFW component differences

The browser loads and independently hashes both sides of the exact reviewed
pair. It requires one official and one custom bundle, the same internal
2.2.6.10 version, matching component topology, and exactly one changed
component. The offline plan reports:

- source and target bundle/main SHA-256 values;
- identical and changed component counts;
- exact byte-position difference ranges for inspection;
- the contiguous main payload size and record count that must cross the wire;
  and
- the required finish acknowledgement, accepted-byte proof, postflight
  response, final `DEB0` reset, contact return, and checksum-valid liveness.

Because stock and CFW report the same firmware version, the operator must
confirm which side of the pair is currently installed. Version replies are
liveness evidence, not CFW provenance. The target is instead bound by its
compiled-in bundle/main hashes, component CRC, exact accepted byte count, and
finish acknowledgement. Installed Apollo MRAM cannot be reread through the
stock Case route.

### 5. Combined Case + Smart Glasses preservation backup

Before recovery, the tool:

- reads all 524,288 bytes from `0x08000000` through `0x0807FFFF`;
- reads all 128 option bytes at `0x1FFF7800`;
- queries a checksum-valid firmware/hardware version frame from each seated
  temple through the reviewed read-only SRAM bridge;
- requires the left and right firmware versions to match; and
- downloads, reparses, size-checks, and SHA-256-checks the matching official
  `EVENOTA` archive before embedding it in the backup.

The downloaded `.g2-backup.json` contains base64-encoded case memory,
SHA-256 hashes, case firmware and bank state, both raw temple-version frames
and route-restoration proofs, and the complete official glasses recovery
bundle. Treat it as private device data.

The case portion is a byte-for-byte installed-state backup. The Smart Glasses
portion is a live identity snapshot plus a validated recovery image for the
reported release; it is not a readback of installed Apollo MRAM, the separate
installed bootloader, keys, pairing state, calibration, or INFO0/INFOC.

### 6. Firmware validation

For an official `EVENOTA` bundle, the browser validates:

- bundle topology, component names, types, offsets, and lengths;
- the fixed `evenota\0` table trailer and contiguous close at end-of-file;
- every component's non-reflected CRC32C;
- the Apollo main-image size, flags, reserved words, CRC-32, type `0xCB`,
  target `0x00438000`, install-region boundary, and vector;
- the Apollo bootloader region boundary and vector when present;
- the charging-case component's `EVEN` wrapper and additive checksum;
- the raw case image's Cortex-M vector table;
- the archive size and SHA-256 when loaded from the hosted catalog; and
- the offline application-alive pogo transfer record count, final sequence,
  final payload size, and 6,000-byte batching plan for each component.

Standalone wrapped or raw case images receive the applicable case-image
checks. Invalid or oversized images are rejected before writes are enabled.
Successful integrity checks are reported separately from publisher trust.
Only a complete pinned digest identifies an archived official image or the
reviewed CFW.

### 7. Inactive-bank staging

Staging erases only the pages required by the selected case image in the
currently inactive physical bank. It does not mass-erase the MCU, overwrite the
active bank, or erase the device-data pages at bank offsets `0x3F000` and
`0x3F800`.

The image is written in ROM-loader blocks, read back, and compared
byte-for-byte and by SHA-256.

### 8. Bank activation

Activation is separate from staging. The tool rereads the inactive bank,
confirms it still matches, rereads the option bytes, and refuses to continue if
the device state changed.

The user must confirm that the backup was stored and type:

```text
ACTIVATE CASE BANK
```

Only then does the webflasher toggle `nSWAP_BANK` while preserving the rest of
the option block. The case resets, returns to its normal application, and is
analyzed again.

## Using the webflasher

### Analyze a case

1. Open the webflasher in a supported desktop browser.
2. Connect the G2 case with a USB-C data cable.
3. Click **Connect & analyze case**.
4. Select the CH340/CH341 serial device in the browser prompt.
5. Wait for the factory-console and ROM-loader passes to complete.
6. Review the case state, identifiers, bank mapping, and firmware versions.

Analysis is read-only. The case may reset while the tool changes between the
normal application and ROM-loader modes.

### Start remote troubleshooting

1. The person with the glasses selects and analyzes their Case and/or selects
   the G2 Bluetooth temples they want to expose.
2. They open **Remote Support**, authorize the technician to control only those
   selected G2 USB/Bluetooth handles, and start a session.
3. They tell the technician the displayed eight-character code.
4. The technician opens **Remote Support**, selects **Technician**, enters the
   session code and separately held technician key, then joins.
5. The technician can attach the serial-compatible remote Case, or start one of
   the allowlisted requester-side tasks: no-flash USB recovery, Automatic
   Apply, Bluetooth Application-mode check, or Bluetooth recovery. The latter
   tasks run in the person's browser against its already selected devices, so
   device exchanges do not traverse the relay. Chrome's protected Bluetooth
   chooser still requires the person to make each initial Left/Right selection.
6. Either side ends the session when finished. An idle session also expires
   after 24 hours — long enough for repeated ~40-minute firmware
   restorations — and the relay keeps no session database.

The browser holding the physical devices performs every USB and Bluetooth
operation. The relay is a small authenticated rendezvous service; it never
opens hardware itself. Requester-side tasks are fixed WebFlasher workflows,
not JavaScript or shell execution: their argument objects are empty, the relay
allowlists each task name, and firmware/device selection stays visible in the
person's browser.

For distant sessions, latency-critical serial loops are batched: the
technician's WebFlasher sends the flash bridge's token-paced transaction
(header, 32-byte chunks each acknowledged by a flow-control token, checksum)
to the person's browser as one bounded, declarative `exchange_batch` step
list, and the person's browser runs the loop against its local port. Steps
are data, never code; every dimension (step count, bytes written and read,
per-step timeouts, total time, serialized size) is capped, and the relay
independently validates the same bounds. The fast path activates only when
the relay advertises the operation in its ready message and the person's
build advertises it in its open result, so mixed versions fall back to
per-operation round trips without probing. Adaptive DATA pacing also
measures the relay round trip and subtracts it from temple ACK latencies, so
link distance is never mistaken for temple congestion, and each case's
proven YHM bridge profiles are remembered per serial so a repeat session
skips the settle ladders.
The customer's one attended authorization covers the selected serial interface
for the life of that session, so no per-command customer approval is required.
The browser's origin and exact `1A86:7523` device check keep the capability
scoped to the G2 Case.

### Operate a customer Case from Codex

The repository includes a project-scoped Codex MCP server in
`scripts/remote_support_mcp.mjs`; `.codex/config.toml` enables it for trusted
checkouts. Restart Codex after installing dependencies so it discovers the
server, then ask it to join the one-time code shown in the customer's browser.
On macOS the server reads the technician credential from the
`SybilSight WebFlasher Remote Support` Keychain item. Other hosts can provide
`SUPPORT_OPERATOR_KEY`.

The MCP tools expose the complete Remote WebFlasher capability set:
join/disconnect, Case analysis, left/right temple interrogation, the traced
bilateral reset with full reopened-telemetry and application-liveness
verification, the combined Case + Smart Glasses backup (`backup_system`,
split-version-pair capable with per-route recovery bundles, with `backup_case`
still available when temples are not seated — and `backup_case` accepts
`reuseSavedBackupPath` to satisfy the flash gate from an existing backup whose
digests recompute cleanly from its embedded bytes and whose recorded serial
matches the freshly analyzed case, sparing the multi-minute flash re-read on a
retry), bounded expert
serial exchanges, Case staging and activation, complete-main Smart Glasses
flashing, the reviewed Stock ↔ CFW differential transfers
(`mode: "differences"`), and the full Automatic Apply workflow
(`automatic_apply`, including the Case-first update and automatic
differential-to-complete fallback). Firmware can be selected either by a local
file path or directly from the deployed WebFlasher's verified archive via
`list_firmware_catalog` and `releaseId`; archive downloads are re-verified
against their catalog size and SHA-256 before use. The archive origin defaults
to the relay host and can be overridden with `WEBFLASHER_CATALOG_URL`.
Mutation tools are annotated as destructive for the technician's Codex
approval policy; this does not create another approval prompt in the
customer's browser.

### Reset and recheck the glasses

1. Insert the left and right temples into the case.
2. Click **Reset both temples & recheck**.
3. Wait for the case to confirm `reset gls L & R, reason: cmd`.
4. The browser closes that console, waits for the temple links, and retries
   explicit `DEA0`/`DEA3` queries in newly opened serial sessions.
5. Review `GLS_L`, `GLS_R`, and the checksum-valid version liveness returned
   by both read-only pogo routes.

This is the physically traced case reset path and does not write firmware.
Live testing found no separate G2 recovery/DFU advertisement across this reset
while the temples were seated.

The 2026-07-25 recovery session validated its practical recovery value. Before
the reset, Case 1.2.57 reported `GLS_L=0, GLS_R=1` and the left application
did not answer. The Case confirmed the fixed dual-route reset, but the
original serial session did not return the immediate post-reset telemetry.
Reopening the normal console restored observation of `GLS_L=1, GLS_R=1`;
read-only bridge queries then returned firmware 2.2.6.10/hardware 5 from both
routes, and both displays worked. No firmware bytes were sent in that
recovery sequence.

It also does not invoke the application-alive `0x52...0x55` pogo OTA wrapper;
the stock case has no USB forwarding route to it.

### Query a running temple

1. Analyze the case and confirm the selected left or right temple is reported
   as present.
2. Under **Volatile read-only bridge**, select either firmware/hardware
   version or battery/voltage status.
3. Confirm the temple is seated and leave USB connected.
4. Click **Run read-only probe**.
5. Review the decoded result and raw checksum-valid temple frame.

Each click performs one fixed request and returns to stock case firmware. If
the tool reports a non-idle YHM baseline, let stock charging activity settle
and retry. This control cannot emit arbitrary bytes or install official or CFW
firmware.

### Easy Mode Bluetooth Update and USB recovery

The bare application URL opens in **Easy Mode**. **Advanced Mode** preserves
the original Connect, Analyze, Preserve, Choose image, and Recovery Console
panes.

After analyzing a local Case, **Disconnect Case USB** closes the selected
WebUSB or Web Serial port and clears the in-page analysis and recovery state.
Previously downloaded backup files remain on the computer. Use this control
before handing the Case to another browser tab or desktop tool; the page also
attempts to release its local port on exit. Remote-support sessions retain
their separate ownership and must be ended through remote support.

1. Choose official Stock or reviewed CFW.
2. Remove both temples from the Case, keep them powered nearby, and disconnect
   the Even app or paired phone.
3. Click **Select LEFT temple**, then choose only the device whose advertised
   name explicitly identifies the Left side. Repeat with **Select RIGHT
   temple**. A wrong, missing, or conflicting side marker is rejected.
4. Confirm the assignments and click **Update … over Bluetooth**. When both
   sides require an update, SybilSight starts independent Left and Right OTA
   sessions simultaneously. If one side stops, the other is allowed to finish
   and both outcomes are retained. The footer shows separate Left and Right
   status bars so connection, transfer, verification, and failure state remain
   visible independently.
5. Keep both temples powered and nearby, and keep the WebFlasher tab in front,
   until all six components have received their END verification on both sides.

Chrome throttles a hidden tab enough to disrupt a multi-fragment BLE block. If
the tab becomes hidden, SybilSight now finishes the in-flight transaction and
pauses at the next verified command boundary. It starts no new OTA command until
the tab is visible again, then resumes automatically.

Each selected side is connected immediately and gets bounded retries if its
saved Web Bluetooth handle is temporarily not advertising. After the final
component returns `END 8`/`END 9`, SybilSight never replays the verified image:
it pauses for 10 seconds to allow the temple to reboot, closes any old live OTA
link, and uses the same selected handle and device ID for a bounded fresh GATT
reconnect/liveness probe without reopening Chrome's chooser. A connection loss
during the package also enters the same 10-second recovery window; after the
saved endpoint reconnects, the package re-enters `BEGIN` and only the current
component restarts from its safe `FILE_CHECK` boundary while the other side
continues independently.

Chrome's native chooser can display both sides because Web Bluetooth cannot
filter on a middle-of-name side token. SybilSight therefore combines the G2
name filter with a mandatory post-selection side check and disconnects any
device that does not unambiguously match the requested side.

If an embedded browser exposes Web Bluetooth but never returns a chooser
result, selection stops waiting after two minutes and reports that no firmware
bytes were sent. This timeout does not classify the temple as failed or make
USB recovery mandatory. Open the same WebFlasher in desktop Chrome or Edge,
wake the requested temple, and retry its side-specific Bluetooth selection.

If Bluetooth is unavailable, the Bluetooth update fails, or either device is
generally non-working or inaccessible over Bluetooth, click **Open USB
recovery**. This reveals the Case-based backup workflow:

1. Click **Select Case** and choose the G2 Case USB device.
2. Click **Diagnose & recover without flashing** first. It classifies each
   seated side as proven Application mode or `recovery-or-unresponsive`; the
   latter intentionally does not claim a specific Apollo bootloader state the
   Case cannot observe. If either side is silent, it issues the bounded traced
   bilateral reboot and proves both checksum-valid Application-mode version
   replies. It then checks previously authorized Bluetooth handles for the
   normal G2 control service. If both sides were already healthy, it performs
   no reset; in either successful case it transmits zero firmware bytes.
3. Only if no-flash recovery is insufficient, leave **Update** selected or
   choose **Restore**.
4. Leave **Update Charging Case first** enabled. It is on by default; no Case
   write occurs when the Case is already current, and the updater never
   downgrades a newer or unknown Case version.
5. Click **Recover … over USB** and keep the Case, glasses, and cable still.

Every USB recovery begins with a fresh full Case analysis, including both physical
banks and all 128 option bytes. When enabled and needed, Apply validates the
latest official Case component, stages only the inactive bank, verifies its
complete readback, activates that bank, and re-analyzes the physical-bank
mapping. The update is accepted only when `nSWAP_BANK` changed, the previously
inactive physical bank is active on the target version, and the previous
active bank remains available as the fallback. It then proves the normal
application banner and opens a separate fresh console to explicitly reissue
`DEA0` with bounded retries. Whether the Case was updated or already current,
the glasses write gate also requires level-0 read access, dual-bank mode,
consistent physical-bank aliases, a valid target-version vector in the active
bank, and a valid fallback-bank vector.

After the Case gate, Apply first obtains a checksum-valid read-only
firmware/hardware-5 reply from each temple, then issues the traced bilateral
`DEB0` reset and obtains fresh replies again. The post-reset identity is the
one used for deployment planning. This normalizes a stale charging-route phase
and prevents old UI analysis or saved browser provenance from choosing the
transfer mode. If initial telemetry is missing a seated contact, the same
bounded reset is used as the recovery attempt instead of stopping before it;
the operation still stops without transmitting firmware if the contact and
application do not return. Smart Glasses firmware bytes remain blocked until
the Case, contacts, and both running temple applications pass these checks. If
the Case-update option is off, an older Case stops at preflight with an
actionable message.

Restore revalidates the selected bundle and rewrites the complete pinned
Apollo main on both temples. It starts right then left, but may reverse that
order only when the retained zero-write setup proof identifies the opposite
allowlisted Case phase. Update also writes the complete pinned Apollo main for
cross-version and unknown-source installs. Before Apply, the no-write transfer
preview reports the selected routes, the firmware bytes that will cross USB,
and—when the installed catalog image is known—the number of source bytes that
actually differ. A fresh checksum-valid Application-mode reply matching the
selected target skips that temple; if both temples match, Update sends zero
firmware bytes and performs only reset/liveness verification. Restore remains
available when an exact pinned-image reinstall is intentional.

The component-difference optimization remains fail-closed for revision 85.
Its main and codec components differ from Stock. Official version changes transfer the complete
CRC-gated Apollo main; the receiver has no safe sparse-write offset, so Update
never transmits arbitrary changed byte ranges inside that component.

The current CFW is selectable and downloadable. Installed Apollo
MRAM readback remains unavailable, and saved recovery audits remain
browser-origin-local rather than portable from a localhost hardware test to
the hosted site.

If fresh Application-mode replies or saved route audits prove the selected
target on both temples, Apply performs only the required bilateral reset and
liveness verification. If only one temple proves the target, it is preserved
and only the other route is eligible for transfer. An older version, unknown
source, or saved proof outside the reviewed pair selects a complete target-main
write for each remaining route instead of attempting the differential path. A
successful Restore or Update saves fresh per-route proof locally, keyed by
Case serial, for later fail-closed updates.

Automatic Apply handles the reviewed failure boundaries as follows:

| Observed state | Automatic action |
| --- | --- |
| Case older than 1.2.57 | Stage 1.2.57 in the inactive bank, verify readback, switch banks, re-analyze, issue fresh `DEA0`, and recheck both vectors |
| Case option bytes, bank aliases, or fallback vector disagree | Stop before any temple reset or firmware transfer |
| One seated contact is initially missing | Issue the bounded traced bilateral reset and require contact plus application liveness to return |
| Both fresh hardware-5 Application replies already match the selected target | Send zero firmware bytes; perform reset and bilateral liveness verification only |
| One fresh hardware-5 Application reply already matches the selected target | Preserve that temple and update only the other route |
| Responsive hardware-5 temples run an older version such as 2.1.1.12 | Transfer the complete pinned target main; never select Stock ↔ CFW differential mode |
| Saved proof disagrees with fresh bilateral identity | Discard the saved plan and transfer the complete pinned target main |
| Just-in-time differential preflight changes before `START` | Retry complete only with proof of zero accepted firmware bytes, exact cleanup, Case 1.2.57 return, and bilateral reset/liveness |
| Differential reaches `FINISH`, but target boot/version liveness fails | Require exact accepted size, FINISH, route cleanup, Case 1.2.57, bilateral application reachability, and a new recovery reset before retrying the complete target |
| Differential failure leaves either temple application unreachable | Stop; do not start the complete fallback through an app-dependent OTA route |
| Read-only YHM baseline is outside the active seated-idle profile | Retry only from exact retained zero-write/zero-transmission proof; switch once to a separately pinned exact profile when recognized, otherwise let the stock app settle for 15 then 45 seconds and re-confirm Case/contact before each probe |
| Allowlisted zero-write YHM setup stop | Perform the bounded settle and setup reset/recheck ladder; if every attempt stops before route selection with immutable zero-byte proof, preserve completed routes, stop wired retries, and direct the operator to fresh Bluetooth full-package recovery |
| Incomplete cached `G2RX` header or payload | Passively scan for a complete same-sequence checksum-valid cached frame; never replay the temple request |
| Exact retained status-16 DATA host timeout after normal retries | Prove byte-for-byte route cleanup, Case 1.2.57, bilateral reset/contact/liveness, then widen the restart budget to six with the final restart triple-paced |
| Silent DATA record (no reply, no acceptance, zero UART/host errors) | Settle 2 s / 8 s / 20 s and resend the identical record in place under the temple's sequence guard, at most 3 per record and 12 per attempt; never escalates pacing memory |
| Two restored explicit DATA rejections recur within 64 records on the same route and target | Classify a persistent receiver/storage boundary, skip the third full-component attempt, restore the Case, and finish with bilateral liveness |
| First final-reset contact, telemetry, banner, YHM, or no-frame check is transient | Wait, issue one bounded second `DEB0`, and repeat the full liveness gate |
| Any transfer mutation, cleanup ambiguity, wrong hardware/version after transfer, or second reset failure | Stop closed and retain the failure audit |

The first hosted retest also exposed a pre-write phase-oscillation edge case.
A status-3 bridge setup reset can leave the Case charging task in the opposite
seated-idle phase. Changing the requested route after the following full Case
return chases that phase back and forth. The writer now keeps the requested
route fixed, waits for a verified Case 1.2.57 application return between
bounded setup retries, and only then samples the YHM baseline again. This
preserves the zero-temple-transmission boundary and lets the Case charging task
settle before any START.

### Restore a pinned main image on running temples

The default firmware selection is the numerically latest official Stock
release, independent of catalog order. Automatic Apply defaults to **Update**
and always targets **Both temples**, using the proof-gated phase-compatible
order. The Advanced Mode manual
recovery console retains its explicit **Both temples** and **Complete pinned
Apollo main** defaults; CFW, single-route, and manual difference operations
remain explicit choices.

1. Analyze case firmware 1.2.57 with the glasses seated and both desired
   routes reported present.
2. Load a hash-pinned stock or reviewed-CFW bundle from the catalog or disk.
3. Under **Guarded running-temple reinstall**, select both routes or one
   explicit route. Both runs right first and then left; each route gets a
   fresh volatile bridge session and complete cleanup.
4. Choose **Complete pinned Apollo main** or **Flash differences · Stock ↔
   CFW**. Difference mode automatically loads and hashes the opposite image,
   shows the five skipped components and one changed component, and validates
   the live source as the exact selected Stock base or reviewed CFW immediately
   before START.
5. Confirm the glasses are seated, accept the single-slot risk, and type
   `FLASH GLASSES FIRMWARE`.
6. Keep the case powered, the lid and glasses still, and the browser awake
   until the audit reports success or `failed_or_uncertain`.
7. Download the audit JSON. Treat the numeric version as identity, not exact
   byte provenance; successful audits still require pinned hashes, accepted
   byte counts, FINISH, reset, and bilateral liveness.

After every selected route and Case 1.2.57 return are verified, the web
flasher sends `DEB0` as the final temple-mutating command. It waits for every
selected contact to return, but does not reuse the reset-confirmation console:
it closes that session and makes up to three newly opened `DEA0`/`DEA3`
attempts. It then performs checksum-valid read-only version probes and
verifies the Case application again. The audit is successful only if this
`finalResetAndLiveness` phase succeeds. Version is liveness evidence; the
complete image and Apollo-main hashes remain provenance.

For a failed or uncertain transfer, the same reset is attempted only when
every attempted route has verified route cleanup and Case 1.2.57 return. The
original transfer outcome remains failed or uncertain. If cleanup is not
verified, the flasher does not send the reset.

This is an application-alive reinstall path. If the temple no longer answers
the version preflight, do not attempt it repeatedly: use a separately proven
SBL/MRAM-recovery or SWD route.

For a read-only liveness check before considering either path, the
[stock-case version diagnostic](scripts/g2_stock_case_diagnostics.md) sends
fixed left/right queries through the normal case console with no SRAM upload.
It checks exact case identity, seated contacts and inactive OTA, and retains
checksum-validated responses and raw captures. A reply establishes only that
this application request was handled; silence does not establish the cause.

### Direct Bluetooth update

1. Remove both temples from the Case. Close the Even app or turn off Bluetooth
   on the paired phone so the arms advertise as `Even G2_*_R_*` and
   `Even G2_*_L_*`.
2. In Easy Mode, choose the target image, then select the Left temple with the
   Left button and the Right temple with the Right button. SybilSight rejects
   a selection unless its explicit advertised side matches the requested side.
3. Confirm the side names and start the Bluetooth update. Keep the WebFlasher
   tab in front. The browser flashes Left and Right simultaneously using
   independent connections, ACK streams, heartbeats, retry state, and audit
   results. If one side stops, the other continues to its own verified outcome;
   retrying does not rewrite an already verified temple.
4. If the tab is hidden, the writer pauses before its next OTA command and
   resumes automatically at that verified boundary when the tab is visible.
   Wait for all six END verifications on both sides. Re-seat both temples in
   the Case and use the normal reset/recheck path for final checksum-valid
   selected-target/hardware-5 liveness proof.

This primary path still depends on the running G2 application and its BLE OTA
service. It is not an application-dead, bootloader, or SWD recovery route.
Use the Case USB recovery controls only when this Bluetooth path fails or a
device is not wirelessly accessible.

### Inspect dead-temple recovery provisioning

1. Acquire INFOC and the selected active INFO0 through a read-only debugger
   session. This webflasher cannot acquire either dump through the stock case.
2. Under **Offline dead-temple candidate**, choose the INFOC dump beginning at
   `0x400C2000` and the active INFO0 dump beginning at offset zero.
3. Review the exact pogo-field match, receive window, SBL restore candidate,
   GPIO override, and MRAM wired-recovery result.

The files remain in the browser. The decoder has no serial or programming
path, and a positive result is not authorization to send an SBL image.

### Recover the charging case

1. Analyze the case.
2. Seat both temples, refresh analysis, click **Back up case + Smart Glasses**,
   and store the downloaded recovery set privately.
3. Select a version from the hosted official archive, or choose a local
   case-compatible firmware file. The reviewed CFW entry is not
   case-recovery-compatible.
4. Confirm the displayed bundle, case version, size, and integrity results.
5. Click **Stage & verify inactive bank**.
6. Do not disconnect or remove power during erase, write, or readback.
7. Review the staged-bank verification result.
8. Check the backup confirmation, type `ACTIVATE CASE BANK`, and activate.
9. Wait for the case to reset and for the fresh analysis to finish.

If staging fails, the original active bank remains selected. Do not attempt
activation unless staging and readback both completed successfully.

## Python flashing tools

Install the Python tool's only external dependency:

```bash
python3 -m pip install -r scripts/requirements.txt
```

The case-USB tool performs the same reviewed-CFW, running-temple operation as
the browser. Offline inspection opens no hardware:

```bash
python3 scripts/g2_case_pogo_flasher.py inspect \
  /path/to/g2-2.2.6.11.bin
```

A read-only preflight loads the volatile bridge, queries one running route,
proves YHM restoration, clears the retained evidence, and returns to case
1.2.57:

```bash
python3 scripts/g2_case_pogo_flasher.py preflight \
  --device /dev/cu.usbserial-XXXX \
  --route right \
  --glasses-seated-confirmed
```

To flash the exact reviewed CFW main on both routes:

```bash
python3 scripts/g2_case_pogo_flasher.py flash-reviewed-cfw \
  /path/to/g2-2.2.6.11.bin \
  --device /dev/cu.usbserial-XXXX \
  --routes both \
  --glasses-seated-confirmed \
  --execute-main-ota \
  --accept-single-slot-risk \
  --confirm-image-sha256 \
  105032302d02ccf943b785070cf15877a918c120b7ca1332bb6261f70eb6d683 \
  --log /path/to/g2-cfw-flash-audit.json
```

To restore the exact pinned official `2.2.6.10` Apollo main on a selected
running route:

```bash
python3 scripts/g2_case_pogo_flasher.py flash-reviewed-official \
  /path/to/g2-2.2.6.10-official.bin \
  --device /dev/cu.usbserial-XXXX \
  --routes right \
  --glasses-seated-confirmed \
  --execute-main-ota \
  --accept-single-slot-risk \
  --confirm-image-sha256 \
  f4dfb0b49ad3de3c2daf17f8a27a157c3dc98411d6a0d3ab2cfd0918f41b9afa \
  --log /path/to/g2-official-flash-audit.json
```

The tool rechecks case 1.2.57 and fresh selected-route presence before loading
the writer. It independently verifies the bridge, complete bundle, and main
payload hashes, every SRAM write, hardware revision 5, every OTA reply, final
accepted size/sequence, retained route restoration, volatile cleanup, and
normal case return. Any missing proof is failure or uncertain state.

`scripts/g2_pogo_flasher.py` provides the same main-only host for an
independently validated raw 1-Mbaud temple UART. Do not point that direct-UART
tool at the stock case CH340; use `g2_case_pogo_flasher.py` for the retail
case USB connection. Neither path backs up Apollo MRAM or recovers a temple
whose application/UART task is already dead. The raw-UART tool cannot issue
the Case reset: after a successful raw transfer, run the Case wrapper's
`reset-both-temples` command so bilateral `DEB0` remains the final mutation
and both routes receive read-only liveness verification.

## Firmware archive

The current published catalog offers 17 official G2 releases and one
SybilSight CFW: 230.87 on 2.3.0.24. All prior CFW entries, their public manifests,
and their site-package assets have been removed. Existing immutable historical
server archives and Git history preserve reproducibility, without appearing in
the active listings or the published writer pins. The archive builder also verifies and archives every R1
Secure DFU package exposed by the authenticated compatibility API, with exact
CDN size, MD5, SHA-256, application, and signed init-packet pins:

```text
G2 official: 2.0.1.14  2.0.3.20  2.0.5.12  2.0.6.14
             2.0.7.16  2.0.8.20  2.0.9.20  2.1.1.8
             2.1.1.12  2.2.0.24  2.2.4.34  2.2.6.10
             2.2.7.14  2.2.8.4  2.2.9.22  2.2.10.10
             2.3.0.24  2.3.2.14  2.4.0.24  2.4.1.4
             2.5.0.14
G2 custom:   2.3.0.24 · SybilSight/230.87
```

```text
R1: 2.0.3.0013  2.0.5.0004  2.0.6.0005  2.0.7.0004
    2.0.8.0012  2.2.0.0014  2.2.4.0003  2.2.5.0005
    2.2.6.0009  2.2.7.0005  2.2.8.0002  2.2.9.0003
    2.3.0.0005  2.3.2.0007  2.3.2.0008  2.4.1.0002
    2.5.0.0005
```

After an R1 Secure DFU transfer, the page reuses the already-authorized
application Bluetooth identity for a bounded, read-only normal-mode service
check. It disconnects both DFU and probe GATT sessions when finished. A normal
application response is separate from firmware-version proof: use SybilSight
Device Info to confirm the exact installed version. If Chromium's saved handle
is stale or the ring does not respond, reselect the application; the page does
not replay the firmware merely because this check is inconclusive.
Both R1 Bluetooth pickers report a two-minute timeout. Chrome can keep a picker
open after that timeout because Web Bluetooth has no picker-cancel API. If the
person chooses the device later, the page accepts that explicit selection;
a late result from an older picker cannot replace a newer choice. The
**Check selected R1 · no firmware write** button checks normal-mode GATT before
starting an update. The **Use previously authorized R1** button can restore
an R1 handle this browser was already granted after a page reload, even when
the chooser has no fresh advertisement; it does not connect until Check is
pressed. If more than one R1 was authorized, the page asks which saved handle
to use. A failed Check reports whether connection, service discovery, or the
buttonless characteristic failed. Restart into update mode stays disabled
until that read-only Check succeeds. A saved Chrome handle can still become
stale; an `Unsupported device` result requires fresh device selection when
the ring advertises again.
Selecting a new R1 application or restarting it into DFU clears any previously
selected DFU handle and the update confirmation; the next transfer requires a
fresh bootloader selection. A ring already in recovery mode can still be
selected directly through the DFU picker. Direct DFU selection does not reuse
an unrelated old application handle as post-transfer reconnection evidence.

It retrieves each original bundle from the Even Realities CDN. If a known CDN
object is unavailable, it checks the preserved evidence paths under
`~/Repo/SybilSight-v2` and `~/Repo/SybilSight`.

Run it with:

```bash
npm run archive:firmware -- --output ./firmware-archive/source-files
```

Revision 85's keyboard source, pinned upstream source/license, build process,
and seven offline checks are in `firmware/cfw/g2-2.3.0.24`. To rebuild, use
Python with `unicorn` and `capstone`, plus clang with ARM support. Restore the
hash-pinned revision-84 build inputs from Git history into an ignored directory:

```bash
mkdir -p work/retired-cfw/2.3.0.24-afa6c1da6bc1
git show ebc9a520ffef881ae8aead799758d1710e9dc1c8:public/firmware-updates/source-files/2.3.0.24-afa6c1da6bc1/g2-2.3.0.24-sybilsight-230.84.bin > work/retired-cfw/2.3.0.24-afa6c1da6bc1/g2-2.3.0.24-sybilsight-230.84.bin
git show ebc9a520ffef881ae8aead799758d1710e9dc1c8:public/firmware-updates/source-files/2.3.0.24-afa6c1da6bc1/cfw_patches-230.84.json > work/retired-cfw/2.3.0.24-afa6c1da6bc1/cfw_patches-230.84.json
npm run build:cfw-2.3.0
```

The builder rejects changed parent, recipe, donor, source, or stock ABI bytes.
It produces a separate local artifact and performs no hardware writes or
publication. Clang changes may produce a new digest; a new digest must be
reviewed and explicitly pinned before publication. The current published
97-operation recipe also replays directly against stock without building C.

Use `--r1-only` to refresh just the R1 packages and `ringReleases` while
preserving current G2 entries. Partial refreshes prune retired custom releases
instead of restoring them from an older index.

To pin a release Even has published since the last archive, query the vendor
check with the headers of a signed-in Even app session (the endpoints answer
`code 403 "Your device went wrong"` anonymously), download and verify the CDN
objects, and print the `RELEASES` / `R1_RELEASES` entries to paste in:

```bash
node scripts/even-firmware-check.mjs --header 'Authorization: Bearer …'
```

The served catalog carries exactly one custom release — the latest reviewed CFW
(`g2-custom-2.3.0.24-230.87`) — and the writer allowlist mirrors it; earlier CFW
candidates are no longer offered.

Each version directory contains the original bundle, every extracted
component, a raw case image, `metadata.json`, and `SHA256SUMS`. The current CFW
directory also contains `manifest.json`, which identifies every hardware-flash
artifact and its digest:

```text
source-files/
  index.json
  r1/
    <version>/
      r1-<version>-<vendor-md5>.zip
      application.bin
      application.dat
      manifest.json
      metadata.json
      SHA256SUMS
  2.2.9.22/
    fc250b05e98a9ff998b4b68f5f99f994.bin
    ...
  2.2.8.4/
    d495a1dffb919795e95135e144345f04.bin
    firmware_codec.bin
    firmware_ble_em9305.bin
    firmware_touch.bin
    firmware_box.bin
    firmware_box.raw.bin
    ota_s200_bootloader.bin
    ota_s200_firmware_ota.bin
    metadata.json
    SHA256SUMS
  2.2.6.10/
    e28738432d7b612d625331b00383149b.bin
    firmware_codec.bin
    firmware_ble_em9305.bin
    firmware_touch.bin
    firmware_box.bin
    firmware_box.raw.bin
    ota_s200_bootloader.bin
    ota_s200_firmware_ota.bin
    metadata.json
    SHA256SUMS
  2.3.0.24-97dcac92482b/
    g2-2.3.0.24-sybilsight-230.87.bin
    cfw_patches-230.87.json
    manifest.json
    firmware_codec.bin
    firmware_ble_em9305.bin
    firmware_touch.bin
    firmware_box.bin
    firmware_box.raw.bin
    ota_s200_bootloader.bin
    ota_s200_firmware_ota.bin
    metadata.json
    SHA256SUMS
```

The CFW entry is accepted only when its full digest, the patch recipe's
stock/output digests, and all reviewed operations match the pinned trust
boundary.

The published `public/firmware-updates/source-files` package is tracked in Git.
Scratch archives and retired local backups under `work/` are ignored.

## Local development

Node.js 22.13 or newer is required.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The development server is for UI work only. Its hot reload can replace the
page while a temple is committing firmware, so device mutation is blocked
there. For a local hardware session, use the static production build instead:

```bash
npm run hardware
```

Then open [http://127.0.0.1:3000](http://127.0.0.1:3000). Rebuild and restart
only when no device operation is active.

Available commands:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server on port 3000 |
| `npm run hardware` | Build and serve a non-hot-reloading local hardware test on `127.0.0.1:3000` |
| `npm test` | Run firmware-parser and safety tests |
| `npm run test:python` | Run the offline Python protocol/transport tests |
| `npm run build` | Create the static production build in `dist/` |
| `npm run check` | Run tests followed by the production build |
| `npm run preview` | Serve the production build locally on port 4173 |
| `npm run archive:firmware` | Build the verified firmware archive |

## Deployment

The production build is static and can be served by any HTTPS host:

```bash
npm run build
```

The repository includes
[`deploy/webflasher.caddy`](deploy/webflasher.caddy), which serves:

- the application from `/share/webflasher`; and
- the iOS release ledger at `/app-versions.json` from
  `/share/sybilsight/app-releases`; and
- `/firmware-updates/*` from `/share/sybilsight`; and
- `/remote-support/*` through the isolated
  `local-sybilsight-remote-support` Home Assistant app.

`deploy/homeassistant-addon` contains that relay app. It accepts one required
`operator_key`, exposes no host port, stores no sessions on disk, and is
reachable only through Caddy's same-origin HTTPS/WebSocket route. It validates
the bounded single-port serial protocol and four fixed requester-side recovery
tasks but has no USB, Bluetooth, shell, or host-computer access of its own.
Install it as the local `sybilsight_remote_support` app and configure a unique
technician key of at least 24 characters. The public health check is
`/remote-support/healthz`.

Pushes to `main` run the test and build steps on the organization's
`self-hosted`, `Linux`, `ARM64`, `rpi4` GitHub Actions runner. The release is
then checksummed, staged over the runner's `homeassistant` SSH target, and
atomically published to `/root/share/webflasher/` on that host. Home
Assistant's Caddy container sees the same directory as `/share/webflasher`.
The deploy seeds `app-versions.json` on first installation, then leaves its
persistent copy untouched. SybilSight's TestFlight pipeline atomically appends
release records containing the bundle identifier, marketing version, build
number, UTC release timestamp, TestFlight/App Store channel, and Apple update
URL. This keeps app releases independently publishable without allowing a later
website tree swap to erase their history. The deploy validates the public ledger
before reporting production healthy.
The same release artifact atomically updates and rebuilds the local Remote
Support app, then proves its advertised protocol and requester-side task list
through the public health endpoint before the deployment can pass. The SSH app
exposes local app sources at `/local_apps/sybilsight-remote-support` and the
Caddy configuration at `/app_configs/c80c7555_caddy-2/Caddyfile`; these paths
must match the mounts exposed by the installed Terminal & SSH app.
The previous release is retained at `/root/share/.webflasher-previous`. Every
build emits `release.json` with its full Git commit identity and the SHA-256 of
the catalog shipped with that build. The same atomic web-root swap publishes
that exact catalog as `/firmware-catalog.json`; only the much larger versioned
firmware archive remains separate. Caddy serves tracked firmware evidence
directories from the atomic web root and falls back to the archive for
historical official versions. The deploy job also stages any new versioned
directories there and verifies the release-bound catalog, its newest official
binary, and every offered reviewed CFW binary. This preserves the historical archive without allowing
an external mirror refresh to change the running app's menu or reviewed target.

Before Automatic Apply or any Advanced Case/Glasses firmware write, the
running tab makes a cache-busted, `no-store` request for `release.json` and
requires an exact commit match and an exact hash match for the independently
published release catalog. It also refuses temple mutation when the catalog is
missing a newer image pinned by the running build. An open tab from an older
deployment—or the narrow boundary between the site swap and final catalog
rename—therefore stops before resetting, erasing, selecting a bank, or
transmitting firmware and asks for a reload. Operation logs and the footer
include the running short commit so hardware reports identify the exact code
that executed. The Caddy example disables caching for the app shell and release
manifest while keeping fingerprinted assets immutable.

The example also applies a content security policy, security headers, SPA
fallback, catalog revalidation, and immutable caching for versioned firmware
files.

## Project structure

```text
src/App.jsx                    Guided recovery interface
src/lib/backup.js              Combined case/glasses recovery artifact builder
src/lib/serial.js              Shared serial and STM32 ROM-loader transport
src/lib/webusb.js              CH340 WebUSB serial-compatible transport
src/lib/remoteSupport.js       Browser relay protocol and safe serializer
src/lib/remoteSerial.js        Single-device remote serial proxy and port
src/lib/firmware.js            Bundle, checksum, image, and option-byte logic
src/lib/pogoBridge.js          Pinned read-only SRAM bridge and proof validation
src/lib/pogoFlashBridge.js     Pinned main-only write bridge and protocol gates
src/lib/releaseIntegrity.js    Running/deployed build identity mutation gate
scripts/build-firmware-archive.mjs
                               CDN mirroring and archive extraction
scripts/g2_pogo_flasher.py     Raw 1-Mbaud temple-UART flasher
scripts/g2_case_pogo_flasher.py
                               Case-USB reviewed-CFW flasher
scripts/g2_case_rom.py         Safety-scoped volatile-SRAM ROM primitives
scripts/remote_support_mcp.mjs Codex technician tools over the remote port
tests/firmware.test.mjs        Parser and safety tests
tests/backup.test.mjs          Combined recovery artifact tests
tests/pogo-flash.test.mjs      Write-bridge and OTA protocol vectors
deploy/webflasher.caddy        Production Caddy site block
deploy/homeassistant-addon/    Authenticated ephemeral relay service
public/even-g2-case-grey.png   G2 product image
```

## Safety and privacy

- Back up the complete case and both seated Smart Glasses before every staging
  attempt.
- Keep the case powered and connected throughout a write operation.
- Keep the WebFlasher tab visible during firmware writes. Screen Wake Lock is
  best-effort and cannot prevent lid closure, shutdown, power loss, browser
  termination, or an operating-system low-power policy from suspending the
  computer.
- Leave the case connected throughout a volatile pogo diagnostic so its
  retained restore proof can be checked and cleared.
- Never use a backup from one case as another case's device-data image.
- Do not publish `.g2-backup.json` files; they can contain identifiers,
  provisioning data, live temple snapshots, and embedded firmware.
- Remote support exposes the selected Case serial interface only after the
  person selects the explicit authorization button. Use a private session code,
  protect the technician key, and end the session immediately after
  troubleshooting.
- Serial control includes firmware-changing capabilities by design. Keep the
  exact G2 USB identity restriction, bounded frame sizes, one-technician limit,
  existing image trust pins, backup gates, readback verification, and deployed
  release-integrity check intact.
- A successful parser or build test is not a substitute for hardware
  validation.
- This software is provided without warranty under the MIT License.

## Troubleshooting

**The connect button says Chromium USB access is required**

Web Serial and WebUSB are unavailable in the current browser. Use a current
Chromium browser and load the app over HTTPS or from `localhost`.

**The case does not appear in the serial picker**

Try a known USB-C data cable, reconnect the case directly rather than through a
hub, and confirm that the operating system recognizes the CH340/CH341 device.
During an enabled device-side Remote Support session, if **Use WebUSB** reports
that the interface is already claimed, use Web Serial on that computer; native
USB serial drivers can make the same interface unavailable to WebUSB. The
WebUSB option is intentionally hidden outside that support state.

**A remote transfer is far slower than expected**

Keep the technician's WebFlasher tab in the foreground for the whole
transfer. Browsers throttle timers in hidden tabs, and that throttling is
paid once per record: the same link and firmware measured 372 ms per record
foregrounded and 967 ms hidden, so a backgrounded tab roughly halves
throughput. The console warns when the tab goes hidden, ACK samples measured
while hidden are excluded from congestion decisions so they cannot escalate
pacing, and the transfer itself remains correct either way.

If records are slow with the tab in front, check the transfer's first log
lines. Each component states whether its flow-control loop runs as one
batched exchange in the person's browser, and when it does not it names the
missing leg — the relay not advertising its serial operations, the relay not
forwarding batches, or the person's browser not advertising batch support.
`https://webflasher.sybilsight.com/remote-support/healthz` reports the
relay's `serialOperations` and `sessionTtlMs`, so an outdated relay is
visible without opening a WebSocket. Both the site and the relay app must be
updated together; either one alone silently falls back to one relay round
trip per 32-byte chunk.

**Remote support cannot join**

Confirm that the code still matches the person's open session, retrieve the
configured technician key, and check
`https://webflasher.sybilsight.com/remote-support/healthz`. An idle session
expires after 24 hours, and only one technician can be connected at a time.

**Analysis times out after a reset**

Reconnect the cable, close other applications that may own the serial port,
choose the device again, and rerun analysis. Do not proceed with recovery from
a partial report.

An analytics export reports `applicationResponsive: null` when a seated temple
has not yet been queried; this is unknown, not a dead application. Charging
percent and voltage parsed from the Case console are labeled as informational
Case estimates. Run the full Smart Glasses analysis for checksum-valid
application status, version, and YHM route proof.

[Even sells the G2 Case](https://www.evenrealities.com/en-FI/products/g2-case)
for **Frame A** and **Frame B** fit geometries. Those labels describe the
matching frame/case fit and are not exposed by the reviewed factory-console or
STM32 ROM fields. The WebFlasher therefore reports the electronic signature
separately and does not guess A/B from the eight-byte factory identifier. An
empty Case legitimately reports `GLS_L:0` and `GLS_R:0`; Automatic Apply stops
before either the Case or glasses are changed until at least one temple is
detected. Use the Case variant matching the glasses and reseat both charging
contacts before retrying.

`sessionRecoveryAuditState` also distinguishes a current-page audit from an
absent one. `not-captured-in-current-page-session` means the export was created
after a reload or before an Apply attempt in that page session; it is not
evidence that no earlier recovery attempt occurred.

**The log reports a short ROM read, such as 31 of 128 bytes**

The Web Serial CH340 path may expose only the first USB packet: one ROM ACK and
31 payload bytes. The current flasher rejects that partial block, opens a new
identified ROM-loader session, and switches to complete 31-byte requests for
the remainder of the capture. Other short-read patterns still receive bounded
fresh-session retries. If analysis still fails, reconnect the Case directly,
close every other serial client, and rerun analysis; never use or restore from
the partial result.

**The case disconnects during activation**

A reset immediately after option-byte programming is expected. Wait for the
tool to reconnect and complete the fresh analysis. If it cannot, disconnect and
reconnect the case, then analyze it without starting another write.

**The operation says this browser tab is running an older WebFlasher**

The production safety release changed after the tab was opened. The write was
blocked before device mutation. Reload the page, confirm the footer and first
operation-log line show the new short commit, reconnect the Case, and retry.

## License

Licensed under the [MIT License](LICENSE.md).

The G2 product image is a user-supplied Even Realities CDN asset and is not
granted additional rights by this repository's MIT license.

### September 8, 2026 vendor firmware check

With app version 2.2.10, both authenticated Even firmware endpoints selected
G2 **2.2.10.10** and R1 **2.2.9.0003**. The R1 package was downloaded again
and is byte-identical to the already archived version; no R1 2.2.10 package
was offered. CDN size and MD5 were checked before pinning SHA-256.
See `docs/firmware/2.2.10-vendor-check.json` for the public release metadata.

The CFW 2.2.10 release was withheld: all 17 named hook sites from g2flash
`b20bfb1551b7857b3260207ca6a841ec52191e89` fail their stock expected-byte
checks at the 2.2.9 addresses. The main payload also moves from file offset
779234 to 779181 because the bootloader shrank by 53 bytes. Codec, BLE,
touch, and case payloads remain byte-identical. A full ROM/RAM/hook rebase
is required before using the latest patches on this stock version.
See `docs/firmware/2.2.9-to-2.2.10-address-comparison.json` for the comparison.

### Guardian connection diagnostics in 230.87

The current CFW adds default-off live connected-phone MAC diagnostics. SybilSight must explicitly enable Guardian mode and its “Show connected device on each lens” toggle. A renewable 30-second lease clears diagnostics after the app stops renewing; reboot also clears it. The LEFT lens uses the upper dashboard lane and RIGHT uses the lower lane. Connected phone GAP Device Names are unavailable in the stock connection snapshot. This display is diagnostic information and does not authenticate or authorize peers. Ten offline firmware checks pass; physical glasses validation remains pending.
