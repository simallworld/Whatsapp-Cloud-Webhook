import express from "express";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();
const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Running Whatsapp Webhook!");
});

// Verify Webhook
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const challenge = req.query["hub.challenge"];
  const token = req.query["hub.verify_token"];

  if (mode && token === process.env.WEBHOOK_VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Handle incoming messages
app.post("/webhook", async (req, res) => {
  // Validate the request body
  const { entry } = req.body;
  if (!entry || entry.length === 0) {
    res.sendStatus(404).send("Invalid request, No entry found");
  }

  // Validate changes
  const changes = entry[0].changes;
  if (!changes || changes.length === 0) {
    res.sendStatus(404).send("Invalid request, No changes found");
  }

  // If status is present, process it
  const statuses = changes[0].value.statuses ? changes[0].value.statuses : null;

  // If message is present, process it
  const messages = changes[0].value.messages ? changes[0].value.messages : null;

  if (statuses) {
    //Handle message status
    console.log(`MESSAGE STATUS UPDATE: 
        ID: ${statuses.id},
        STATUS: ${statuses.status}
        `);
  }

  // Send automated reply for text messages
  if (messages) {
    //Handle received messages
    if (messages.type === "text") {
      if (
        messages.text.body.toLowerCase() === "hi" ||
        messages.text.body.toLowerCase() === "hello"
      ) {
        sendMessage(messages.from, "Hello! How can I assist you today?");
      }
    }
    console.log(JSON.stringify(messages, null, 2));
  }

  // Send automated context response reply for text messages
  if (messages) {
    //Handle received messages
    if (messages.type === "text") {
      if (
        messages.text.body.toLowerCase() === "hi" ||
        messages.text.body.toLowerCase() === "hello"
      ) {
        replyMessage(
          messages.from,
          "Hello! How can I assist you today?",
          messages.id
        );
      }
    }
    console.log(JSON.stringify(messages, null, 2));
  }

  // Send list interactive messages
  if (messages) {
    //Handle received messages
    if (messages.type === "text") {
      if (messages.text.body.toLowerCase() === "list") {
        sendList(messages.from);
      }
    }
    console.log(JSON.stringify(messages, null, 2));
  }

  // Send interactive messages
  if (messages) {
    //Handle received messages
    if (messages.type === "interactive") {
      if (messages.interactive.type() === "list_reply") {
        await sendMessage(
          messages,
          `You selected the option with id: ${messages.interactive.list_reply.id} - Title: ${messages.interactive.list_reply.title}`
        );
      }
    }
    console.log(JSON.stringify(messages, null, 2));
  }

  // Send button interactive messages
  if (messages) {
    //Handle received messages
    if (messages.type === "interactive") {
      if (messages.text.body.toLowerCase() === "buttons") {
        sendReplyButtons(messages.from);
      }
    }

    if (messages.interactive.type() === "button_reply") {
      await sendMessage(
        messages,
        `You selected the button with id: ${messages.interactive.button_reply.id} - Title: ${messages.interactive.button_reply.title}`
      );
    }

    console.log(JSON.stringify(messages, null, 2));
  }

  res.status(200).send("Webhook processed");
});

// Send message endpoint
const sendMessage = async (to, body) => {
  await axios({
    method: "POST",
    url: "copy url from whatsapp api setup page",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
    },
    data: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: {
        body,
      },
    }),
  });
};

// Send reply message endpoint
const replyMessage = async (to, body, messageId) => {
  await axios({
    method: "POST",
    url: "copy url from whatsapp api setup page",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
    },
    data: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: {
        body,
      },
      context: {
        message_id: messageId,
      },
    }),
  });
};

// Send interactive message endpoint
const sendList = async (to) => {
  await axios({
    method: "POST",
    url: "copy url from whatsapp api setup page",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
    },
    data: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "interactive",
      interactive: {
        type: "list",
        header: {
          type: "text",
          text: "Message Header",
        },
        body: {
          text: "This is a interactive list message",
        },
        footer: {
          text: "This is the Message Footer",
        },
        action: {
          button: "Tap for options",
          sections: [
            {
              title: "First Section",
              rows: [
                {
                  id: "first_option",
                  title: "First option",
                  description: "The is the description of the First Option",
                },
                {
                  id: "second_option",
                  title: "Second option",
                  description: "The is the description of the Second Option",
                },
                {
                  id: "third_option",
                  title: "Third option",
                  description: "The is the description of the Third Option",
                },
              ],
            },
            {
              title: "Second Section",
              rows: [
                {
                  id: "first_option",
                  title: "First option",
                  description: "The is the description of the First Option",
                },
                {
                  id: "second_option",
                  title: "Second option",
                  description: "The is the description of the Second Option",
                },
                {
                  id: "third_option",
                  title: "Third option",
                  description: "The is the description of the Third Option",
                },
              ],
            },
          ],
        },
      },
    }),
  });
};

// Send interactive message endpoint
const sendReplyButtons = async (to) => {
  await axios({
    method: "POST",
    url: "copy url from whatsapp api setup page",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
    },
    data: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "interactive",
      interactive: {
        type: "button",
        header: {
          type: "text",
          text: "Message Header",
        },
        body: {
          text: "This is a interactive reply button message",
        },
        footer: {
          text: "This is the Message Footer",
        },
        action: {
          buttons: [
            {
              type: "reply",
              reply: {
                id: "first-button",
                title: "First Button",
              },
            },
            {
              type: "reply",
              reply: {
                id: "second-button",
                title: "Second Button",
              },
            },
          ],
        },
      },
    }),
  });
};

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on PORT- ${PORT}`);
});
