package com.mixturemachine.app;

import com.mixturemachine.app.config.JwtUtil;
import com.mixturemachine.app.dto.request.*;
import com.mixturemachine.app.model.*;
import com.mixturemachine.app.repository.*;
import com.mixturemachine.app.service.AuthService;
import com.mixturemachine.app.service.impl.*;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LedgerTests {
    @Mock AttendanceRepository attendance;
    @InjectMocks LedgerServiceImpl ledger;

    @Test
    void changingAttendanceKeepsOriginalRate() {
        var day = LocalDate.of(2026, 6, 1);
        String id = "worker_" + day;
        when(attendance.findById(id)).thenReturn(Optional.of(new Attendance(id, "worker", day, "A", 440)));
        when(attendance.save(any())).thenAnswer(call -> call.getArgument(0));
        var row = ledger.save(new AttendanceRequest("worker", day, "P", 520));
        assertEquals(440, row.rateThatDay());
        assertEquals("P", row.status());
        assertEquals(id, row.id());
    }

    @Test
    void pinAndToken() {
        var jwt = new JwtUtil("a".repeat(32));
        var auth = new AuthService("0417", jwt);
        var token = auth.login("0417").token();
        assertTrue(jwt.valid(token));
        assertFalse(new JwtUtil("b".repeat(32)).valid(token));
        for (int i = 0; i < 5; i++) {
            assertEquals(401, assertThrows(ResponseStatusException.class,
                () -> auth.login("1234")).getStatusCode().value());
        }
        assertEquals(429, assertThrows(ResponseStatusException.class,
            () -> auth.login("0417")).getStatusCode().value());
    }
}
