const API = "/api";

const hospitalSelect =
    document.getElementById("hospitalSelect");

const doctorSelect =
    document.getElementById("doctorSelect");

const tokenForm =
    document.getElementById("tokenForm");

const medicineForm =
    document.getElementById("medicineForm");

const medicineMode =
    document.getElementById("medicineMode");

const hospitalCards =
    document.getElementById("hospitalCards");

const tokenResult =
    document.getElementById("tokenResult");

const medicineList =
    document.getElementById("medicineList");

const toast =
    document.getElementById("toast");

const visitDate =
    document.getElementById("visitDate");


/* =========================
   DATE
========================= */

const today =
    new Date().toISOString().split("T")[0];

visitDate.min = today;
visitDate.value = today;


/* =========================
   TOAST
========================= */

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


/* =========================
   SCROLL
========================= */

function scrollToSection(id) {

    document
        .getElementById(id)
        .scrollIntoView({
            behavior: "smooth"
        });
}


/* =========================
   MEDICINE MODE
========================= */

medicineMode.addEventListener(
    "change",
    () => {

        document.body.classList.toggle(
            "medicine-mode",
            medicineMode.checked
        );

        if (medicineMode.checked) {

            showToast(
                "💊 Medicine Reminder Mode ON — Blue Theme"
            );

        } else {

            showToast(
                "❤️ Patient Queue Mode ON — Red Theme"
            );
        }
    }
);


/* =========================
   LOAD HOSPITALS
========================= */

async function loadHospitals() {

    try {

        const response =
            await fetch(`${API}/hospitals`);

        const hospitals =
            await response.json();

        document.getElementById(
            "hospitalCount"
        ).textContent = hospitals.length;


        hospitalSelect.innerHTML = `
            <option value="">
                Choose Hospital
            </option>
        `;


        hospitals.forEach(hospital => {

            const option =
                document.createElement("option");

            option.value = hospital.id;

            option.textContent =
                `${hospital.name} — ${hospital.type}`;

            hospitalSelect.appendChild(option);
        });


        hospitalCards.innerHTML = "";

        hospitals.forEach(hospital => {

            const card =
                document.createElement("div");

            card.className =
                "hospital-card";

            card.innerHTML = `

                <h4>
                    🏥 ${hospital.name}
                </h4>

                <p>
                    📍 ${hospital.address}
                </p>

                <p>
                    ☎️ ${hospital.phone || "Contact hospital"}
                </p>

                <div class="hospital-actions">

                    <a
                        class="small-btn"
                        href="tel:${hospital.phone || ""}"
                    >
                        📞 Call
                    </a>

                    <a
                        class="small-btn"
                        href="${hospital.map_url}"
                        target="_blank"
                    >
                        📍 Location
                    </a>

                </div>
            `;

            hospitalCards.appendChild(card);
        });

    } catch (error) {

        showToast(
            "Unable to load hospital data."
        );

        console.error(error);
    }
}


/* =========================
   LOAD DOCTORS
========================= */

hospitalSelect.addEventListener(
    "change",
    async () => {

        const hospitalId =
            hospitalSelect.value;

        doctorSelect.innerHTML = `
            <option value="">
                Loading doctors...
            </option>
        `;

        if (!hospitalId) {

            doctorSelect.innerHTML = `
                <option value="">
                    First choose hospital
                </option>
            `;

            return;
        }


        try {

            const response =
                await fetch(
                    `${API}/doctors/${hospitalId}`
                );

            const doctors =
                await response.json();


            doctorSelect.innerHTML = `
                <option value="">
                    Choose Available Doctor
                </option>
            `;


            if (doctors.length === 0) {

                doctorSelect.innerHTML = `
                    <option value="">
                        No doctors currently available
                    </option>
                `;

                return;
            }


            doctors.forEach(doctor => {

                const option =
                    document.createElement("option");

                option.value = doctor.id;

                option.textContent =
                    `${doctor.name} — ${doctor.specialization}`;

                doctorSelect.appendChild(option);
            });

        } catch (error) {

            doctorSelect.innerHTML = `
                <option value="">
                    Unable to load doctors
                </option>
            `;
        }
    }
);


/* =========================
   TOKEN BOOKING
========================= */

tokenForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const data = {

            patientName:
                document.getElementById(
                    "patientName"
                ).value.trim(),

            mobile:
                document.getElementById(
                    "patientMobile"
                ).value.trim(),

            hospitalId:
                hospitalSelect.value,

            doctorId:
                doctorSelect.value,

            visitDate:
                visitDate.value
        };


        try {

            const response =
                await fetch(`${API}/tokens`, {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(data)
                });


            const result =
                await response.json();


            if (!response.ok) {

                showToast(
                    result.error ||
                    "Token booking failed."
                );

                return;
            }


            tokenResult.classList.remove(
                "hidden"
            );


            tokenResult.innerHTML = `

                <h4>
                    🎉 Token Successfully Booked
                </h4>

                <div class="token-number">
                    #${result.tokenNumber}
                </div>

                <p>
                    <strong>Patient:</strong>
                    ${result.patientName}
                </p>

                <p>
                    <strong>Hospital:</strong>
                    ${result.hospital}
                </p>

                <p>
                    <strong>Doctor:</strong>
                    ${result.doctor}
                </p>

                <p>
                    <strong>Specialization:</strong>
                    ${result.specialization}
                </p>

                <p>
                    <strong>Date:</strong>
                    ${result.date}
                </p>

                <br>

                <button
                    class="whatsapp-btn"
                    onclick="sendTokenWhatsApp(
                        '${result.tokenNumber}',
                        '${result.patientName}',
                        '${result.hospital}',
                        '${result.doctor}'
                    )"
                >
                    💬 Send Token to WhatsApp
                </button>
            `;


            showToast(
                `Token #${result.tokenNumber} booked successfully!`
            );


            tokenForm.reset();

            visitDate.value = today;

            doctorSelect.innerHTML = `
                <option value="">
                    First choose hospital
                </option>
            `;

        } catch (error) {

            showToast(
                "Server connection failed."
            );

            console.error(error);
        }
    }
);


/* =========================
   WHATSAPP TOKEN
========================= */

function sendTokenWhatsApp(
    token,
    patient,
    hospital,
    doctor
) {

    const message =
        `SmartCare Token Confirmation%0A%0A` +
        `Patient: ${encodeURIComponent(patient)}%0A` +
        `Token: #${token}%0A` +
        `Hospital: ${encodeURIComponent(hospital)}%0A` +
        `Doctor: ${encodeURIComponent(doctor)}`;

    window.open(
        `https://wa.me/919486869758?text=${message}`,
        "_blank"
    );
}


/* =========================
   WHATSAPP SUPPORT
========================= */

document.getElementById(
    "whatsappButton"
).href =
    "https://wa.me/919486869758?text=" +
    encodeURIComponent(
        "Hello SmartCare, I need help."
    );


/* =========================
   MEDICINE REMINDER
========================= */

medicineForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const data = {

            patientName:
                document.getElementById(
                    "medicinePatient"
                ).value.trim(),

            mobile:
                document.getElementById(
                    "medicineMobile"
                ).value.trim(),

            medicineName:
                document.getElementById(
                    "medicineName"
                ).value.trim(),

            dosage:
                document.getElementById(
                    "dosage"
                ).value.trim(),

            reminderTime:
                document.getElementById(
                    "reminderTime"
                ).value
        };


        try {

            const response =
                await fetch(
                    `${API}/medicines`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(data)
                    }
                );


            const result =
                await response.json();


            if (!response.ok) {

                showToast(
                    result.error ||
                    "Reminder could not be saved."
                );

                return;
            }


            showToast(
                "🔔 Medicine reminder saved!"
            );


            await requestNotificationPermission();

            startReminderChecker();

            loadMedicineReminders(
                data.mobile
            );


            medicineForm.reset();

        } catch (error) {

            showToast(
                "Unable to save medicine reminder."
            );
        }
    }
);


/* =========================
   BROWSER NOTIFICATION
========================= */

async function requestNotificationPermission() {

    if (
        "Notification" in window &&
        Notification.permission === "default"
    ) {

        await Notification.requestPermission();
    }
}


function sendMedicineNotification(
    medicine
) {

    if (
        "Notification" in window &&
        Notification.permission === "granted"
    ) {

        new Notification(
            "💊 Medicine Reminder",
            {
                body:
                    `${medicine.medicine_name}` +
                    ` ${medicine.dosage || ""}` +
                    ` — Time to take your medicine.`
            }
        );
    }

    showToast(
        `💊 Time for ${medicine.medicine_name}`
    );
}


/* =========================
   REMINDER CHECKER
========================= */

let notifiedTimes = {};


function startReminderChecker() {

    setInterval(
        async () => {

            const mobile =
                document.getElementById(
                    "medicineMobile"
                ).value.trim();

            if (!mobile) return;


            try {

                const response =
                    await fetch(
                        `${API}/medicines/${mobile}`
                    );

                const medicines =
                    await response.json();


                const now =
                    new Date();

                const currentTime =
                    now.toTimeString()
                        .slice(0, 5);


                medicines.forEach(
                    medicine => {

                        const key =
                            `${medicine.id}-${currentTime}`;

                        if (
                            medicine.reminder_time ===
                            currentTime &&
                            !notifiedTimes[key]
                        ) {

                            notifiedTimes[key] =
                                true;

                            sendMedicineNotification(
                                medicine
                            );
                        }
                    }
                );

            } catch (error) {
                console.log(error);
            }

        },
        30000
    );
}


/* =========================
   LOAD MEDICINES
========================= */

async function loadMedicineReminders(
    mobile
) {

    if (!mobile) return;


    const response =
        await fetch(
            `${API}/medicines/${mobile}`
        );

    const medicines =
        await response.json();


    medicineList.innerHTML = "";


    medicines.forEach(medicine => {

        const item =
            document.createElement("div");

        item.className =
            "medicine-item";

        item.innerHTML = `

            <div>

                <strong>
                    💊 ${medicine.medicine_name}
                </strong>

                <span>
                    ${medicine.dosage || "Dosage not specified"}
                </span>

            </div>

            <strong>
                ⏰ ${medicine.reminder_time}
            </strong>

        `;

        medicineList.appendChild(item);
    });
}


/* =========================
   START
========================= */

loadHospitals();

startReminderChecker();

requestNotificationPermission();
