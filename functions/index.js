/**
 * Import function triggers from their respective submodules:
 *
 * const {onCall} = require("firebase-functions/v2/https");
 * const {onDocumentWritten} = require("firebase-functions/v2/firestore");
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

const {setGlobalOptions} = require("firebase-functions");
const {onRequest} = require("firebase-functions/https");
const logger = require("firebase-functions/logger");

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// Create and deploy your first functions
// https://firebase.google.com/docs/functions/get-started

// exports.helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });

const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp();

async function resetHomework() {

    try {
    const db = getFirestore();

    const students = await db.collection("Users").get();
    const years = await db.collection("year-dashboard").get();


    const batch = db.batch();

    students.forEach(student => {
        batch.update(student.ref, {
            didhomework: {},
            feedback: "",
            feedbackSeen: false,
            homework: {}
        });
    });

    years.forEach(year => {
        batch.update(year.ref, {
            hwFile: "",
            hwList: {},
            questionsHw: {}
        })
    })

    await batch.commit();


    console.log("Weekly homework reset completed.");
    } catch (error) {
        console.error("Failed", error);
        throw error
    } 
}



exports.testReset = onRequest(async (req, res) => {
    await resetHomework();
    res.send("Reset complete");
})