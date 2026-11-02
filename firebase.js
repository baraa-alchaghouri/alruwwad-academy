import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut, setPersistence, browserSessionPersistence } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore, addDoc, collection, getDocs, updateDoc, doc, getDoc, serverTimestamp, query, where } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyC9H_UlkDJlNNcp-BSEWq7QCPOs-9qISq0",
  authDomain: "user-login-ed128.firebaseapp.com",
  projectId: "user-login-ed128",
  storageBucket: "user-login-ed128.firebasestorage.app",
  messagingSenderId: "755798755491",
  appId: "1:755798755491:web:ea0cbfd4c47f57863dd716"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);



let page = window.location.pathname.split("/").pop().replace(".html", "");
if (page === "") page = "index";

if (page === "index") {
  const signUpForm = document.getElementById("sign-up-form");

  signUpForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const dob = document.getElementById("dob").value;
    const number = document.getElementById("number").value;

    try {
      await addDoc(collection(db, "Bookings"), {
        name: name,
        dob: dob,
        number: number,
        createdAt: serverTimestamp()
      });

      alert("Thank you for signing up. We will contact you soon!");
      signUpForm.reset();

    } catch (error) {
      console.error(error.code, error.message);
      alert("Error submitting form.");
      signUpForm.reset()
    }
  })
}

if (page === "student-login") {

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('login-btn');
const statusMessage = document.getElementById('status-message');


loginBtn.addEventListener('click', (e) => {
  e.preventDefault();

  const email = emailInput.value + "@gmail.com";
  const password = passwordInput.value;

  setPersistence(auth, browserSessionPersistence);

  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      statusMessage.style.color = "green";
      statusMessage.innerText = "Login successful! Redirecting...";
      window.location.href = "student-dashboard.html"
    })
    .catch(() => {
      statusMessage.style.color = "red";
      statusMessage.innerText = `Error: incorrect username or password`;
    });

});
}

if (page === "student-dashboard") {

const loaderContainer = document.getElementById("loader-container");
const protectedContent = document.getElementById("protected-content");
const studentSpecific = document.getElementById("student-specific")
const welcome = document.getElementById("welcome");
const hwList = document.getElementById("hw-list");
const questionsHwContainer = document.getElementById("questions-hw-container");
const addHwSection = document.getElementById("add-homework-section");
const linkHwSection = document.getElementById("link-homework-section");
const questionsHwSection = document.getElementById("questions-hw-section");
const questionsContainer = document.getElementById("questions-container");
const studentDetails = document.getElementById("student-details");
const backToDashboard = document.getElementById("back");
const addHwButton = document.getElementById("add-other-hw");
const homeworkInputs = document.getElementById("homework-inputs");
const feedbackContainer = document.getElementById("feedback-container");
const feedbackModal = document.getElementById("feedback-modal");
addHwSection.style.display = "none";
questionsHwSection.style.display = "none";
questionsContainer.style.display = "none";
backToDashboard.style.display = "none";
linkHwSection.style.display = "none";

backToDashboard.addEventListener("click", () => {
  addHwSection.style.display = "none";
  questionsHwSection.style.display = "none";
  questionsContainer.innerHTML = "";
  linkHwSection.style.display = "none";
  studentDetails.style.display = "block";
  backToDashboard.style.display = "none";
});


const schoolYears = {
  "year0": "التمهيدي",
  "year1": "الأول",
  "year2": "الثاني",
  "year3": "الثالث",
  "year4": "الرابع",
  "year5": "الخامس",
  "year6": "السادس",
  "year7": "السابع"
}

async function loadDashboard (user, year, id) {

  welcome.innerText = `مرحبًا ${user.Name} !`;

  hwList.innerHTML = `
  <h3 class="hw-list-title">واجباتك لهذا الأسبوع:</h3>
  `;  


  const finished = (button) => {
    button.innerText = "أحسنت! لقد أكملت الواجب";
    button.classList.add("disabled-hw-btn");
  }

  const changeButton = (button) => {
    const buttonClass = Array.from(button.classList).filter(i => Number.isInteger(Number(i)));
    const hw = year["hwList"][buttonClass];
    user.didhomework[hw] ? finished(button) : button.innerText = "أكملت الواجب";
  };


  if (year["hwList"].length > 0) {

    year["hwList"].map(i => {
    hwList.insertAdjacentHTML("beforeend",
    `<div class="hw-and-button">
    <li class="hw-item">${i}</li>
    <br>
    <button class="button ${year["hwList"].indexOf(i)} finished-homework""></button>
    </div>
    `)}).join("");

    document.querySelectorAll(".finished-homework").forEach(button => {
      changeButton(button);
    })

    
    document.querySelectorAll(".finished-homework").forEach(button => {
      button.addEventListener("click", () => {
        const hw = year["hwList"][Array.from(button.classList).filter(i => Number.isInteger(Number(i)))];
        const userDashboard = doc(db, "Users", id);
        updateDoc(userDashboard, {
          [`didhomework.${hw}`] : true
        });
        finished(button);
      })
    })

  } else {

    hwList.innerText = "لم توضع الواجبات بعد"

  };

  let questions = Object.keys(year["questionsHw"]);
  let sortedQuestions = [];
  let num = Object.keys(year["questionsHw"]).length;
  for (let j = 1; j < num + 1; j ++) {
    for (let i = 0; i < num; i ++) {
      if (Number(year["questionsHw"][questions[i]][1]) === j) {
        sortedQuestions.push(questions[i]);
      }
    }
  };


  if (sortedQuestions.length > 0) {

    if (year["hwFile"]) {

    questionsHwContainer.insertAdjacentHTML("beforeend", `
      <iframe src="${year.hwFile}#page=1&zoom=50&navpanes=0&scrollbar=0" height="700px" frameborder="0"></iframe>
      <br>
      <br>
      `)
    }

    sortedQuestions.forEach(question => {
      if (year["questionsHw"][question][0] === "text") {
        questionsHwContainer.insertAdjacentHTML("beforeend", `
          <legend for="${question}">${question}</legend>
          <br>
          <div class="col-sm-8"><input type="text" id="${question}" class="form-control question" placeholder="Type answer..."></div>
          <br>
          <br>
          `) 
        } else if (year["questionsHw"][question][0] === "file") {
        questionsHwContainer.insertAdjacentHTML("beforeend", `
          <legend for="${question}">${question}</legend>
          <br>
          <div class="col-sm-8"><input type="file" id="${question}" class="form-control question" multiple></div>
          <br>
          <br>
          `)
      } else if (year["questionsHw"][question][0] === "textarea") {
        questionsHwContainer.insertAdjacentHTML("beforeend", `
          <legend for="${question}">${question}</legend>
          <br>
          <div class=col-sm-8><textarea id="${question}" class="form-control question" placeholder="Type answer..." rows="7"></textarea></div>
          <br>
          <br>
          `)
      } else if (typeof year["questionsHw"][question][0] === "object") {
        let choices = [];
        for (let i = 1; i < 6; i++) {
          if (year["questionsHw"][question][0]["choice" + i]) {
            choices.push(year["questionsHw"][question][0]["choice" + i]);
          }
        }

        questionsHwContainer.insertAdjacentHTML("beforeend", `
         <fieldset>
            <legend>${question}</legend>

            ${choices.map((choice, i) => `
                <input 
                    type="radio" 
                    name="${question}" 
                    id="${question}-choice${i}" 
                    value="${choice}"
                >

                <label for="${question}-choice${i}">
                    ${choice}
                </label>
                <br>
            `).join("")}

        </fieldset>
        <br>
        <br>`);
      }

    });

    questionsHwContainer.insertAdjacentHTML("beforeend", `
      <button class="button" id="send-questions-homework">أرسل أجوبتك</button>
    `);

    async function getStudentFiles (question, answers) {
      const files = question.files;
      for (const file of files) {
        const storageRef = ref(storage, `studentResponse/${file.name}`);
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        answers[question.id] = downloadURL;
        question.value = "";
      }
    }


    document.getElementById("send-questions-homework").addEventListener("click", async () => {
      let answers = {};
      for (const question of document.querySelectorAll(".question")) {
        if (question.type !== "file") {
          answers[question.id] = question.value;
          question.value = "";
        } else {
          await getStudentFiles(question, answers);
        }
      };

      const userDashboard = doc(db, "Users", id);
      updateDoc(userDashboard, {
        homework: answers
      });

      alert("Your answers have been sent to your teacher.")
    })
  };

  const showFeedback = (student) => {
    feedbackModal.classList.remove("hidden");
    feedbackContainer.innerText = ":New feedback for your recent homework";
    feedbackContainer.innerHTML += `<br><br> ${student.feedback}`;
  }

  const hideFeedback = () => {
    feedbackModal.classList.add("hidden");
    feedbackContainer.innerHTML = "";
    feedbackContainer.innerText = "";
  }

  user.feedback && !user.feedbackSeen ? showFeedback(user) : hideFeedback();
  if (user.feedback && user.feedbackSeen) {
    questionsHwContainer.insertAdjacentHTML("beforeend", `
      <button class="button" id="view-feedback">View Feedback</button>
    `);

    document.getElementById("view-feedback").addEventListener("click", () => {
      showFeedback(user);
    })
  }

  document.querySelector(".close-feedback").addEventListener("click", () => {
    hideFeedback();
    const userDashboard = doc(db, "Users", id);
    updateDoc(userDashboard, {
      feedbackSeen: true
    })
  })

};

async function getTeacherStudents(currentUser) {

  const teacherRef = doc(db, "Users", currentUser.uid);
  const teacherSnap = await getDoc(teacherRef);

  if (!teacherSnap.exists()) {
    throw new Error("Teacher profile not found.");
  }

  const teacher = teacherSnap.data();

  if (teacher.Role !== "Teacher" || !teacher.Year) {
    throw new Error("You are not authorised to view this class.");
  }

  const studentsQuery = query(
    collection(db, "Users"),
    where("Role", "==", "Student"),
    where("Year", "==", teacher.Year)
  );

  const studentsSnap = await getDocs(studentsQuery);

  return studentsSnap.docs.map(studentDoc => ({
    id: studentDoc.id,
    ...studentDoc.data()
  }));
}


async function loadTeacherDashboard(user) {

  welcome.innerText = `أهلا بك أستاذة ${user.Name}`;
  studentSpecific.innerHTML = "";
  studentSpecific.innerHTML = `
    <p>قائمة طلابك في الصف ${schoolYears[user.Year]}:</p>
  <div id="student-list">
  </div>
  `;

  const studentList = document.getElementById("student-list");

  const studentData = await getTeacherStudents(auth.currentUser);

  for (const student of studentData) {
    studentList.insertAdjacentHTML("beforeend", `
    <button class="student">${student.Name}</button>
    <br>
    <br>
    `);

  };

  

  studentSpecific.innerHTML += `
  <br>
  <br>
  <button id="add-homework" class="button teacher-button">أضف واجبًا</button>
  `
  
  const students = document.querySelectorAll(".student");
  students.forEach(student => {
    student.addEventListener("click", () => {
      let order;
      for (let i = 0; i < studentData.length; i ++) {
        if (studentData[i]["Name"] === student.innerText) {
          order = i;
          break;
        }
      }
      
      studentDetails.innerHTML = "";
      welcome.style.display = "none";
      studentSpecific.style.display = "none";

      studentDetails.innerHTML = `
      <button id="back-to-main" class="teacher-button button">عودة إلى جميع الطلاب</button>
      <p>الطالب ${student.innerText}:</p>
      `;

      for (const key in studentData[order]["didhomework"]) {
        studentData[order]["didhomework"][key] ? studentDetails.innerHTML += `<p>${key}: أكمل الواجب</p>` : studentDetails.innerHTML += `<p>${key}: لم يكمل الواجب بعد</p>`
      }

      const displayHomework = () => {
        studentDetails.innerHTML +=`
        <p>أجوبة الطالب ${student.innerText} في الأسفل:</p>
        `;


        for (let i = 0; i < Object.keys(studentData[order]["homework"]).length; i ++) {
          studentDetails.innerHTML += `
          <div>
            <p>${Object.keys(studentData[order]["homework"])[i]} : ${studentData[order]["homework"][Object.keys(studentData[order]["homework"])[i]]}</p>
          </div>
          `
        }

        studentDetails.innerHTML += `
        <br>
        <textarea id="feedback" placeholder="Feedback" class="form-control"></textarea>
        <br>
        <br>
        <button id="submit-feedback" class="teacher-button button">إرسال</button>
        ` 

        document.getElementById("submit-feedback").addEventListener("click", () => {
          const userDashboard = doc(db, "Users", studentData[order]["id"]);
          updateDoc(userDashboard, {
            feedback: document.getElementById("feedback").value
          });
          alert("Sent successfully!");
          document.getElementById("feedback").value = "";
        })
      }

      studentData[order]["homework"] ? displayHomework() : studentDetails.innerHTML += `<p>لا توجد أجوبة</p>`;

      document.getElementById("back-to-main").addEventListener("click", () => {
        studentDetails.innerHTML = "";
        welcome.style.display = "block";
        studentSpecific.style.display = "block";
      })
    })
  });


  document.getElementById("add-homework").addEventListener("click", () => {
    
    welcome.style.display = "none";
    studentSpecific.style.display = "none";
    studentDetails.innerHTML = `
    <button id="back-to-main" class="teacher-button button">عودة إلى جميع الطلاب</button>
    <br>
    <button class="button teacher-button" id="hwList-btn">أضف الواجبات</button>
    <button class="button teacher-button" id="link-hw-btn">أضف ملفًا</button>
    <button class="button teacher-button" id="questions-hw-btn">أضف أسئلة</button>
    `;
  

    document.getElementById("hwList-btn").addEventListener("click", () => {
      
      studentDetails.style.display = "none";
      backToDashboard.style.display = "block";
      addHwSection.style.display = "block";
      homeworkInputs.innerHTML = `
      <div class="col-sm-6">
      <input type="text" name="hw1" id="hw1" class="form-control hw-list-input" placeholder="الواجب" required>
      </div>
      <br>
      `;
    });

    addHwButton.addEventListener("click", () => {
      homeworkInputs.insertAdjacentHTML("beforeend", `
      <div class="col-sm-6">
      <input type="text" name="hw1" id="hw1" class="form-control hw-list-input" placeholder="الواجب" required>
      </div>
      <br>
      `);
    });

  document.getElementById("link-hw-btn").addEventListener("click", () => {

    studentDetails.style.display = "none";
    backToDashboard.style.display = "block";
    linkHwSection.style.display = "block";

  });

  document.getElementById("questions-hw-btn").addEventListener("click", () => {

    studentDetails.style.display = "none";
    backToDashboard.style.display = "block";
    questionsHwSection.style.display = "block";
    questionsContainer.style.display = "block";

  });

  document.getElementById("text").addEventListener("click", () => {
    let num;
    num = document.querySelectorAll(".question").length + 1;
    questionsContainer.insertAdjacentHTML("beforeend", `
    <br>
    <div class="col-sm-8">
    <input placeholder="السؤال" class="text-question form-control question ${num}">
    </div>
    <br>
    `);
  });

  document.getElementById("long-text").addEventListener("click", () => {
    let num;
    num = document.querySelectorAll(".question").length + 1;
    questionsContainer.insertAdjacentHTML("beforeend", `
    <br>
    <div class="col-sm-8">
    <input placeholder="السؤال" class="long-text-question form-control question ${num}">
    </div>
    <br>
    `);
  });

  document.getElementById("multiple-choice").addEventListener("click", () => {
    let num;
    num = document.querySelectorAll(".question").length + 1;
    questionsContainer.insertAdjacentHTML("beforeend", `
    <br>
    <div class=col-sm-8>
    <input placeholder="السؤال" class="multiple-choice-question form-control question ${num}" id="${num}">
    </div>
    <br>
    <div class="col-sm-8">
    <input placeholder="الخيار الأول" class="mcq-answer form-control" id="${num}">
    </div>
    <br>
    <div class="col-sm-8">
    <input placeholder="الخيار الثاني" class="mcq-answer form-control" id="${num}">
    </div>
    <br>
    <div class="col-sm-8">
    <input placeholder="الخيار الثالث" class="mcq-answer form-control" id="${num}">
    </div>
    <br>
    <div class="col-sm-8">
    <input placeholder="الخيار الرابع" class="mcq-answer form-control" id="${num}">
    </div>
    <br>
    <div class="col-sm-8">
    <input placeholder="الخيار الخامس" class="mcq-answer form-control" id="${num}">
    </div>
    <br>
    <div class="col-sm-8">
    <select class="form-control mcq-right-answer" id="${num}">
      <option value="">الجواب الصحيح</option>
      <option value="choice1">الخيار الأول</option>
      <option value="choice2">الخيار الثاني</option>
      <option value="choice3">الخيار الثالث</option>
      <option value="choice4">الخيار الرابع</option>
      <option value="choice5">الخيار الخامس</option>
    </select>
    </div>
    <br>
    `);
  });

  document.getElementById("file-question").addEventListener("click", () => {
    let num;
    num = document.querySelectorAll(".question").length + 1;
    questionsContainer.insertAdjacentHTML("beforeend", `
    <br>
    <div class="col-sm-8">
    <input placeholder="السؤال" class="file-question form-control question ${num}">
    </div>
    <br>
    `);
  });

  document.getElementById("send-hw-list").addEventListener("click", () => {

    let hwListInputs = [];
    document.querySelectorAll(".hw-list-input").forEach(input => {
      hwListInputs.push(input.value);
      input.value = "";
    });

    let hwListObject = {};
    hwListInputs.forEach(hw => {
      hwListObject[hw] = false;
    });

    const yearDashboard = doc(db, "year-dashboard", user.Year);
    updateDoc(yearDashboard, {
      hwList: hwListInputs
    });

    studentData.forEach(student => {
      const studentDashboard = doc(db, "Users", student.id);
      updateDoc(studentDashboard, {
        didhomework: hwListObject
      })
    })

    alert("Homeworks sent successfuly");

  });

  document.getElementById("send-link-hw").addEventListener("click", async () => {
    const linkHwInput = document.querySelector(".file-input");
    const files = linkHwInput.files;
    
    if (!files) {
      alert("Please select a file");
      return;
    };

    for (const file of files) {
      const storageRef = ref(storage, `homework/${file.name}`);

      await uploadBytes(storageRef, file);

      const downloadURL = await getDownloadURL(storageRef);

      const yearDashboard = doc(db, "year-dashboard", user.Year);
      updateDoc(yearDashboard, {
        hwFile: downloadURL
      });

      linkHwInput.value = "";
      alert("Sent successfully");
    }
  });

  document.getElementById("send-questions-hw").addEventListener("click", () => {

    let questions = {};
    let textQuestions = document.querySelectorAll(".text-question");
    let longtextQuestions = document.querySelectorAll(".long-text-question");
    let mcqQuestions = document.querySelectorAll(".multiple-choice-question");
    let mcqChoices = document.querySelectorAll(".mcq-answer");
    let mcqAnswer = document.querySelectorAll(".mcq-right-answer");
    let fileQuestions = document.querySelectorAll(".file-question");
    
    if (textQuestions) {
      for (const question of textQuestions) {
        questions[question.value] = ["text", Array.from(question.classList).filter(i => Number.isInteger(Number(i)))[0]];
      }
    };

    if (longtextQuestions) {
      for (const question of longtextQuestions) {
        questions[question.value] = ["textarea", Array.from(question.classList).filter(i => Number.isInteger(Number(i)))[0]];
      }
    };

    if (fileQuestions) {
      for (const question of fileQuestions) {
        questions[question.value] = ["file", Array.from(question.classList).filter(i => Number.isInteger(Number(i)))[0]];
      }
    };

    if (mcqQuestions) {
      for (const question of mcqQuestions) {
        let id = question.id;
        let allChoices = [];
        let rightAnswer;
        mcqChoices.forEach(choice => choice.id === id ? allChoices.push(choice) : allChoices);
        mcqAnswer.forEach(answer => answer.id === id ? rightAnswer = answer : rightAnswer);
        
        questions[question.value] = [{
          "choice1": allChoices[0].value,
          "choice2": allChoices[1].value,
          "choice3": allChoices[2].value,
          "choice4": allChoices[3].value,
          "choice5": allChoices[4].value,
          "rightAns": rightAnswer.options[rightAnswer.selectedIndex].text
        }, Array.from(question.classList).filter(i => Number.isInteger(Number(i)))[0]];
      }
    }

    

    const yearDashboard = doc(db, "year-dashboard", user.Year);
    updateDoc(yearDashboard, {
      questionsHw: questions
    });

    questionsContainer.innerHTML = "";
    questions = {};
    alert("Sent successfully");

  })


  document.getElementById("back-to-main").addEventListener("click", () => {
    studentDetails.innerHTML = "";
    welcome.style.display = "block";
    studentSpecific.style.display = "block";
  });

});

}


const findUser = async(id) => {

  let userRole;

  const userRef = doc(db, "Users", id);
  const userSnapshot = await getDoc(userRef);
  const userData = userSnapshot.data();

  const yearRef = doc(db, "year-dashboard", userData.Year);
  const yearSnap = await getDoc(yearRef);

  const yearData = yearSnap.data();

  userRole = userData["Role"];

  if (userRole === "Student") {
    loadDashboard(userData, yearData, id);
    protectedContent.style.display = "block";
  } else {
    loadTeacherDashboard(userData, yearData, id);
    protectedContent.style.display = "block";
  }

};



let inactivityTimeout;
const INACTIVITY_LIMIT = 30 * 60 * 1000;

const autoLogout = () => {
  signOut(auth).then(() => {
    window.location.href = "student-login.html";
  }).catch((error) => console.error("Error signing out:", error));
};

const resetTimer = () => {
  clearTimeout(inactivityTimeout);
  inactivityTimeout = setTimeout(autoLogout, INACTIVITY_LIMIT);
};

const inactivityTracker = () => {
  const activityEvents = ["mousedown", "keydown", "scroll", "touchstart", "click"];
  activityEvents.forEach(event => {
    window.addEventListener(event, resetTimer);
  });

  resetTimer();

  return () => {
    activityEvents.forEach(event => {
      window.removeEventListener(event, resetTimer);
    });
    clearTimeout(inactivityTimeout);
  }
};



onAuthStateChanged(auth, async(user) => {
  loaderContainer.style.display = "none";

  if (!user) {
    window.location.href = "admin-login.html";
    clearTimeout(inactivityTimeout);
  } else {
    const cleanup = inactivityTracker();
    const userUid = user.uid;
    findUser(userUid);
  }
});


document.getElementById("logout-btn").addEventListener("click", () => {
  signOut(auth).then(() => {
      protectedContent.style.display = "none";
      window.location.href = "index.html";
  });
});

}
