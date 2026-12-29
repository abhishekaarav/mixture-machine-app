package com.mixturemachine.app.config;

import com.mixturemachine.app.model.MessageTemplate;
import com.mixturemachine.app.repository.MessageTemplateRepository;
import java.util.List;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;

@Configuration
public class Templates {
    @Bean
    ApplicationRunner seedTemplates(MessageTemplateRepository templates) {
        return args -> {
            for (var item : List.of(
                new MessageTemplate("diwali", "दीवाली", "नमस्ते {Name} जी, आपको और आपके परिवार को दीपावली की हार्दिक शुभकामनाएँ!"),
                new MessageTemplate("chhath", "छठ पूजा", "नमस्ते {Name} जी, आपको और आपके परिवार को छठ पूजा की हार्दिक शुभकामनाएँ!"),
                new MessageTemplate("holi", "होली", "नमस्ते {Name} जी, आपको और आपके परिवार को होली की हार्दिक शुभकामनाएँ!"),
                new MessageTemplate("eid", "ईद", "नमस्ते {Name} जी, आपको और आपके परिवार को ईद मुबारक!"),
                new MessageTemplate("available", "खाली मशीन", "नमस्ते {Name} जी, मिक्सर मशीन खाली है। बुकिंग के लिए फ़ोन करें।"))) {
                if (!templates.existsById(item.id())) templates.save(item);
            }
        };
    }
}
